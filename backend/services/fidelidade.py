"""Programa de fidelidade CineMax: pontos por compra, níveis e resgate."""

from services.store import ApiError

# Cada ponto vale R$ 0,05 quando usado como desconto (20 pontos = R$ 1,00).
POINT_VALUE_CENTS = 5

# Níveis definidos pelo total de pontos já ganhos em compras.
LEVELS = [
    {"id": "bronze", "name": "Bronze", "min_points": 0, "bonus_percent": 0},
    {"id": "prata", "name": "Prata", "min_points": 300, "bonus_percent": 10},
    {"id": "ouro", "name": "Ouro", "min_points": 800, "bonus_percent": 25},
]


def level_for(points_earned):
    current = LEVELS[0]
    for level in LEVELS:
        if points_earned >= level["min_points"]:
            current = level
    return current


def next_level_for(points_earned):
    return next(
        (level for level in LEVELS if level["min_points"] > points_earned),
        None,
    )


def points_for_payment(amount_cents, points_earned):
    """1 ponto por real pago, com bônus do nível atual."""
    base = amount_cents // 100
    bonus = base * level_for(points_earned)["bonus_percent"] // 100
    return base + bonus


def validate_points_to_use(store, user_id, requested, total_cents):
    """Retorna (pontos usados, desconto em centavos)."""
    if requested is None:
        return 0, 0
    if isinstance(requested, bool) or not isinstance(requested, int) or requested < 0:
        raise ApiError(400, "invalid_points", "A quantidade de pontos é inválida.")
    if requested == 0:
        return 0, 0
    balance = store.points_balance(user_id)
    if requested > balance:
        raise ApiError(
            400,
            "insufficient_points",
            f"Você tem apenas {balance} ponto(s) disponível(is).",
        )
    # Não é possível usar mais pontos do que o valor do pedido.
    points_used = min(requested, total_cents // POINT_VALUE_CENTS)
    return points_used, points_used * POINT_VALUE_CENTS


def award_points(store, user_id, amount_cents, order_id, description):
    points = points_for_payment(amount_cents, store.points_earned_total(user_id))
    store.add_points(user_id, points, "earn", description, order_id)
    return points


def loyalty_summary(store, user_id):
    earned = store.points_earned_total(user_id)
    balance = store.points_balance(user_id)
    level = level_for(earned)
    upcoming = next_level_for(earned)
    return {
        "balance": balance,
        "balance_value_cents": balance * POINT_VALUE_CENTS,
        "points_earned": earned,
        "point_value_cents": POINT_VALUE_CENTS,
        "level": level,
        "next_level": upcoming,
        "points_to_next_level": (
            upcoming["min_points"] - earned if upcoming else 0
        ),
        "levels": LEVELS,
        "history": store.points_history(user_id),
    }
