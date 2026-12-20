import json
import secrets
import sqlite3
import threading
from contextlib import contextmanager
from datetime import datetime, timedelta
from pathlib import Path

from services.store import CINEMAS, MOVIES, SNACKS, make_sessions, now_utc


class SQLiteStore:
    """SQLite-backed storage for account, reservation, and order data."""

    def __init__(self, database_path):
        self.lock = threading.RLock()
        self.movies = {movie["id"]: dict(movie) for movie in MOVIES}
        self.cinemas = {cinema["id"]: dict(cinema) for cinema in CINEMAS}
        self.snacks = {snack["id"]: dict(snack) for snack in SNACKS}
        self.sessions = make_sessions(self.movies, self.cinemas)
        if database_path != ":memory:":
            Path(database_path).parent.mkdir(parents=True, exist_ok=True)
        self.connection = sqlite3.connect(
            database_path,
            timeout=30,
            check_same_thread=False,
            isolation_level=None,
        )
        self.connection.row_factory = sqlite3.Row
        self.connection.execute("PRAGMA foreign_keys = ON")
        self.connection.execute("PRAGMA journal_mode = WAL")
        self._initialize_schema()
        self._load_sessions()

    def _initialize_schema(self):
        self.connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL COLLATE NOCASE UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS tokens (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                movie_id TEXT NOT NULL,
                cinema_id TEXT NOT NULL,
                starts_at TEXT NOT NULL,
                date TEXT NOT NULL,
                data TEXT NOT NULL,
                UNIQUE(movie_id, cinema_id, starts_at)
            );
            CREATE TABLE IF NOT EXISTS occupied_seats (
                session_id INTEGER NOT NULL REFERENCES sessions(id),
                seat TEXT NOT NULL,
                PRIMARY KEY(session_id, seat)
            );
            CREATE TABLE IF NOT EXISTS reservations (
                id TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                session_id INTEGER NOT NULL REFERENCES sessions(id),
                seats TEXT NOT NULL,
                expires_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                data TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS reservations_session_expiry
                ON reservations(session_id, expires_at);
            CREATE INDEX IF NOT EXISTS orders_user
                ON orders(user_id);
            CREATE TABLE IF NOT EXISTS order_participants (
                order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                PRIMARY KEY(order_id, user_id)
            );
            CREATE TABLE IF NOT EXISTS order_groups (
                code TEXT PRIMARY KEY,
                order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
                deadline TEXT NOT NULL,
                status TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS order_groups_pending
                ON order_groups(status, deadline);
            CREATE TABLE IF NOT EXISTS loyalty_ledger (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
                points INTEGER NOT NULL,
                kind TEXT NOT NULL,
                description TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS loyalty_ledger_user
                ON loyalty_ledger(user_id);
            CREATE TABLE IF NOT EXISTS reviews (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                movie_id TEXT NOT NULL,
                rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
                text TEXT NOT NULL,
                created_at TEXT NOT NULL,
                UNIQUE(user_id, movie_id)
            );
            CREATE INDEX IF NOT EXISTS reviews_movie
                ON reviews(movie_id);
            """
        )

    def _load_sessions(self):
        for session in self.sessions:
            self.connection.execute(
                """
                INSERT OR IGNORE INTO sessions
                    (movie_id, cinema_id, starts_at, date, data)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    session["movie"]["id"],
                    session["cinema"]["id"],
                    session["starts_at"],
                    session["date"],
                    json.dumps(session),
                ),
            )

        rows = self.connection.execute(
            "SELECT id, data FROM sessions ORDER BY id"
        ).fetchall()
        self._sessions_by_id = {}
        for row in rows:
            session = json.loads(row["data"])
            session["id"] = row["id"]
            self._sessions_by_id[row["id"]] = session
            self.connection.executemany(
                """
                INSERT OR IGNORE INTO occupied_seats (session_id, seat)
                VALUES (?, ?)
                """,
                [
                    (row["id"], seat)
                    for seat in ("A3", "B6", "C2", "D7", "F4")
                ],
            )

    @property
    def sessions(self):
        if not hasattr(self, "_sessions_by_id"):
            return self._initial_sessions
        current_time = datetime.now()
        return [
            session
            for session in self._sessions_by_id.values()
            if datetime.fromisoformat(session["starts_at"]) > current_time
        ]

    @sessions.setter
    def sessions(self, value):
        self._initial_sessions = value

    @contextmanager
    def transaction(self):
        with self.lock:
            self.connection.execute("BEGIN IMMEDIATE")
            try:
                yield self
            except Exception:
                self.connection.rollback()
                raise
            else:
                self.connection.commit()

    def close(self):
        with self.lock:
            self.connection.close()

    @staticmethod
    def _user_from_row(row):
        if row is None:
            return None
        return {
            "id": row["id"],
            "name": row["name"],
            "email": row["email"],
            "password_hash": row["password_hash"],
            "created_at": row["created_at"],
        }

    @staticmethod
    def _reservation_from_row(row):
        return {
            "id": row["id"],
            "user_id": row["user_id"],
            "session_id": row["session_id"],
            "seats": json.loads(row["seats"]),
            "status": "reserved",
            "expires_at": datetime.fromisoformat(row["expires_at"]),
        }

    def add_user(self, name, email, password_hash):
        with self.lock:
            try:
                cursor = self.connection.execute(
                    """
                    INSERT INTO users (name, email, password_hash, created_at)
                    VALUES (?, ?, ?, ?)
                    """,
                    (
                        name,
                        email,
                        password_hash,
                        now_utc().isoformat(timespec="seconds"),
                    ),
                )
            except sqlite3.IntegrityError:
                return None
            return self._user_from_row(
                self.connection.execute(
                    "SELECT * FROM users WHERE id = ?", (cursor.lastrowid,)
                ).fetchone()
            )

    def user_for_id(self, user_id):
        with self.lock:
            row = self.connection.execute(
                "SELECT * FROM users WHERE id = ?", (user_id,)
            ).fetchone()
        return self._user_from_row(row)

    def user_for_email(self, email):
        with self.lock:
            row = self.connection.execute(
                "SELECT * FROM users WHERE email = ?", (email.strip().lower(),)
            ).fetchone()
        return self._user_from_row(row)

    def issue_token(self, user_id, ttl_hours=24):
        token = secrets.token_urlsafe(32)
        expires_at = now_utc() + timedelta(hours=ttl_hours)
        with self.lock:
            self.connection.execute(
                "INSERT INTO tokens (token, user_id, expires_at) VALUES (?, ?, ?)",
                (token, user_id, expires_at.isoformat(timespec="seconds")),
            )
        return token, expires_at.isoformat(timespec="seconds")

    def user_for_token(self, token):
        with self.lock:
            row = self.connection.execute(
                """
                SELECT users.*, tokens.expires_at
                FROM tokens JOIN users ON users.id = tokens.user_id
                WHERE tokens.token = ?
                """,
                (token,),
            ).fetchone()
            if row is None:
                return None
            if datetime.fromisoformat(row["expires_at"]) <= now_utc():
                self.connection.execute("DELETE FROM tokens WHERE token = ?", (token,))
                return None
        return self._user_from_row(row)

    def revoke_token(self, token):
        with self.lock:
            self.connection.execute("DELETE FROM tokens WHERE token = ?", (token,))

    def get_session(self, session_id):
        if isinstance(session_id, bool):
            return None
        return self._sessions_by_id.get(session_id)

    @property
    def next_order_id(self):
        with self.lock:
            row = self.connection.execute(
                "SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM orders"
            ).fetchone()
            return row["next_id"]

    def occupied_seats_for(self, session_id):
        with self.lock:
            rows = self.connection.execute(
                "SELECT seat FROM occupied_seats WHERE session_id = ?",
                (session_id,),
            ).fetchall()
        return {row["seat"] for row in rows}

    def add_occupied_seats(self, session_id, seats):
        with self.lock:
            self.connection.executemany(
                """
                INSERT INTO occupied_seats (session_id, seat)
                VALUES (?, ?)
                """,
                [(session_id, seat) for seat in seats],
            )

    def active_reservations(self):
        with self.lock:
            self.expire_groups()
            self.connection.execute(
                "DELETE FROM reservations WHERE expires_at <= ?",
                (now_utc().isoformat(timespec="seconds"),),
            )
            rows = self.connection.execute(
                "SELECT * FROM reservations"
            ).fetchall()
        return [self._reservation_from_row(row) for row in rows]

    def get_reservation(self, reservation_id):
        with self.lock:
            row = self.connection.execute(
                "SELECT * FROM reservations WHERE id = ?", (reservation_id,)
            ).fetchone()
        return self._reservation_from_row(row) if row else None

    def add_reservation(self, reservation):
        with self.lock:
            self.connection.execute(
                """
                INSERT INTO reservations (id, user_id, session_id, seats, expires_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    reservation["id"],
                    reservation["user_id"],
                    reservation["session_id"],
                    json.dumps(reservation["seats"]),
                    reservation["expires_at"].isoformat(timespec="seconds"),
                ),
            )

    def delete_reservation(self, reservation_id):
        with self.lock:
            self.connection.execute(
                "DELETE FROM reservations WHERE id = ?", (reservation_id,)
            )

    def add_order(self, order_id, user_id, order):
        with self.lock:
            self.connection.execute(
                "INSERT INTO orders (id, user_id, data) VALUES (?, ?, ?)",
                (order_id, user_id, json.dumps(order)),
            )

    def update_order(self, order_id, order):
        with self.lock:
            self.connection.execute(
                "UPDATE orders SET data = ? WHERE id = ?",
                (json.dumps(order), order_id),
            )

    def get_order(self, order_id):
        with self.lock:
            row = self.connection.execute(
                "SELECT data FROM orders WHERE id = ?", (order_id,)
            ).fetchone()
        return json.loads(row["data"]) if row else None

    def order_for_reference(self, reference):
        with self.lock:
            row = self.connection.execute(
                "SELECT data FROM orders "
                "WHERE json_extract(data, '$.order.reference') = ?",
                (reference,),
            ).fetchone()
        return json.loads(row["data"]) if row else None

    def add_participant(self, order_id, user_id):
        with self.lock:
            self.connection.execute(
                "INSERT OR IGNORE INTO order_participants (order_id, user_id) "
                "VALUES (?, ?)",
                (order_id, user_id),
            )

    def _user_order_rows(self, user_id, extra_where="", params=()):
        return self.connection.execute(
            f"""
            SELECT data FROM orders
            WHERE (user_id = ? OR id IN (
                SELECT order_id FROM order_participants WHERE user_id = ?
            )) {extra_where}
            """,
            (user_id, user_id, *params),
        ).fetchall()

    def orders_for_user(self, user_id):
        with self.lock:
            self.expire_groups()
            rows = self._user_order_rows(user_id)
        return [json.loads(row["data"]) for row in rows]

    def order_for_user(self, user_id, order_id):
        with self.lock:
            self.expire_groups()
            rows = self._user_order_rows(user_id, "AND id = ?", (order_id,))
        return json.loads(rows[0]["data"]) if rows else None

    # Compra em grupo -------------------------------------------------------

    def add_group(self, code, order_id, deadline):
        with self.lock:
            self.connection.execute(
                "INSERT INTO order_groups (code, order_id, deadline, status) "
                "VALUES (?, ?, ?, 'pending')",
                (code, order_id, deadline.isoformat(timespec="seconds")),
            )

    def group_order_id(self, code):
        with self.lock:
            row = self.connection.execute(
                "SELECT order_id FROM order_groups WHERE code = ?", (code,)
            ).fetchone()
        return row["order_id"] if row else None

    def set_group_status(self, code, status):
        with self.lock:
            self.connection.execute(
                "UPDATE order_groups SET status = ? WHERE code = ?",
                (status, code),
            )

    def expire_groups(self):
        """Libera assentos e estorna pontos de grupos que não pagaram a tempo."""
        with self.lock:
            self.connection.execute("SAVEPOINT expire_groups")
            try:
                due = self.connection.execute(
                    "SELECT code, order_id FROM order_groups "
                    "WHERE status = 'pending' AND deadline <= ?",
                    (now_utc().isoformat(timespec="seconds"),),
                ).fetchall()
                for row in due:
                    order = self.get_order(row["order_id"])
                    if order is None:
                        continue
                    seats = [ticket["seat"] for ticket in order["tickets"]]
                    self.connection.executemany(
                        "DELETE FROM occupied_seats WHERE session_id = ? AND seat = ?",
                        [(order["session"]["id"], seat) for seat in seats],
                    )
                    order["order"]["status"] = "expired"
                    order["group"]["status"] = "expired"
                    for share in order["group"]["shares"]:
                        if share["status"] == "paid":
                            share["status"] = "refunded"
                    self.update_order(row["order_id"], order)
                    self.reverse_points_for_order(row["order_id"])
                    self.set_group_status(row["code"], "expired")
            except Exception:
                self.connection.execute("ROLLBACK TO expire_groups")
                self.connection.execute("RELEASE expire_groups")
                raise
            self.connection.execute("RELEASE expire_groups")

    # Fidelidade ------------------------------------------------------------

    def add_points(self, user_id, points, kind, description, order_id=None):
        if not points:
            return
        with self.lock:
            self.connection.execute(
                """
                INSERT INTO loyalty_ledger
                    (user_id, order_id, points, kind, description, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    user_id,
                    order_id,
                    points,
                    kind,
                    description,
                    now_utc().isoformat(timespec="seconds"),
                ),
            )

    def points_balance(self, user_id):
        with self.lock:
            row = self.connection.execute(
                "SELECT COALESCE(SUM(points), 0) AS balance "
                "FROM loyalty_ledger WHERE user_id = ?",
                (user_id,),
            ).fetchone()
        return row["balance"]

    def points_earned_total(self, user_id):
        """Pontos ganhos em compras válidas (define o nível do cliente)."""
        with self.lock:
            row = self.connection.execute(
                """
                SELECT COALESCE(SUM(points), 0) AS earned FROM loyalty_ledger
                WHERE user_id = ? AND kind IN ('earn', 'earn_reversal')
                """,
                (user_id,),
            ).fetchone()
        return row["earned"]

    def points_history(self, user_id, limit=10):
        with self.lock:
            rows = self.connection.execute(
                """
                SELECT points, kind, description, order_id, created_at
                FROM loyalty_ledger WHERE user_id = ?
                ORDER BY id DESC LIMIT ?
                """,
                (user_id, limit),
            ).fetchall()
        return [dict(row) for row in rows]

    def reverse_points_for_order(self, order_id):
        with self.lock:
            rows = self.connection.execute(
                """
                SELECT user_id, kind, SUM(points) AS points FROM loyalty_ledger
                WHERE order_id = ? AND kind IN ('earn', 'redeem')
                GROUP BY user_id, kind
                """,
                (order_id,),
            ).fetchall()
            for row in rows:
                if not row["points"]:
                    continue
                reversal_kind = (
                    "earn_reversal" if row["kind"] == "earn" else "redeem_reversal"
                )
                description = (
                    "Estorno dos pontos ganhos (grupo não concluído)"
                    if row["kind"] == "earn"
                    else "Devolução dos pontos usados (grupo não concluído)"
                )
                self.add_points(
                    row["user_id"], -row["points"], reversal_kind, description, order_id
                )

    # Avaliações ------------------------------------------------------------

    def save_review(self, user_id, movie_id, rating, text):
        with self.lock:
            self.connection.execute(
                """
                INSERT INTO reviews (user_id, movie_id, rating, text, created_at)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(user_id, movie_id) DO UPDATE SET
                    rating = excluded.rating,
                    text = excluded.text,
                    created_at = excluded.created_at
                """,
                (
                    user_id,
                    movie_id,
                    rating,
                    text,
                    now_utc().isoformat(timespec="seconds"),
                ),
            )

    def reviews_for_movie(self, movie_id):
        with self.lock:
            rows = self.connection.execute(
                """
                SELECT reviews.id, reviews.user_id, reviews.rating, reviews.text,
                       reviews.created_at, users.name
                FROM reviews JOIN users ON users.id = reviews.user_id
                WHERE reviews.movie_id = ?
                ORDER BY reviews.created_at DESC, reviews.id DESC
                """,
                (movie_id,),
            ).fetchall()
        return [dict(row) for row in rows]
