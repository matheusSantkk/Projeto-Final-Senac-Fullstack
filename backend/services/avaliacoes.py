"""Avaliações verificadas: só avalia quem comprou ingresso para o filme."""

from services.reservas import first_name_and_initial
from services.store import ApiError, get_store


VALID_ORDER_STATUSES = {"confirmed", "used"}


def has_ticket_for_movie(store, user_id, movie_id):
    return any(
        order["movie"]["id"] == movie_id
        and order["order"]["status"] in VALID_ORDER_STATUSES
        for order in store.orders_for_user(user_id)
    )


def movie_reviews(movie_id, user=None):
    store = get_store()
    movie = store.movies.get(movie_id)
    if movie is None:
        raise ApiError(404, "movie_not_found", "Filme não encontrado.")
    rows = store.reviews_for_movie(movie_id)
    reviews = [
        {
            "id": row["id"],
            "author": first_name_and_initial(row["name"]),
            "rating": row["rating"],
            "text": row["text"],
            "created_at": row["created_at"],
            "verified": True,
            "is_mine": bool(user and row["user_id"] == user["id"]),
        }
        for row in rows
    ]
    average = (
        round(sum(review["rating"] for review in reviews) / len(reviews), 1)
        if reviews
        else None
    )
    viewer = None
    if user:
        mine = next((review for review in reviews if review["is_mine"]), None)
        viewer = {
            "can_review": has_ticket_for_movie(store, user["id"], movie_id),
            "my_review": mine,
        }
    return {
        "movie_id": movie_id,
        "average": average,
        "count": len(reviews),
        "reviews": reviews,
        "demo_reviews": movie["reviews"],
        "viewer": viewer,
    }


def save_review(user, movie_id, payload):
    store = get_store()
    if movie_id not in store.movies:
        raise ApiError(404, "movie_not_found", "Filme não encontrado.")
    if not isinstance(payload, dict):
        raise ApiError(400, "invalid_body", "Envie a avaliação como objeto JSON.")
    rating = payload.get("rating")
    if isinstance(rating, bool) or not isinstance(rating, int) or not 1 <= rating <= 5:
        raise ApiError(400, "invalid_rating", "A nota deve ser de 1 a 5 estrelas.")
    text = payload.get("text")
    text = " ".join(text.split()) if isinstance(text, str) else ""
    if not 3 <= len(text) <= 500:
        raise ApiError(
            400, "invalid_review_text", "Escreva um comentário de 3 a 500 caracteres."
        )
    if not has_ticket_for_movie(store, user["id"], movie_id):
        raise ApiError(
            403,
            "review_not_allowed",
            "Somente quem comprou ingresso para este filme pode avaliá-lo.",
        )
    store.save_review(user["id"], movie_id, rating, text)
    return movie_reviews(movie_id, user)
