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

    def orders_for_user(self, user_id):
        with self.lock:
            rows = self.connection.execute(
                "SELECT data FROM orders WHERE user_id = ?", (user_id,)
            ).fetchall()
        return [json.loads(row["data"]) for row in rows]

    def order_for_user(self, user_id, order_id):
        with self.lock:
            row = self.connection.execute(
                "SELECT data FROM orders WHERE id = ? AND user_id = ?",
                (order_id, user_id),
            ).fetchone()
        return json.loads(row["data"]) if row else None
