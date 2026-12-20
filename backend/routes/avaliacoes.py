from flask import Blueprint, g, jsonify, request

from services.avaliacoes import movie_reviews, save_review
from services.store import optional_user, require_auth


avaliacoes_bp = Blueprint("avaliacoes", __name__)


@avaliacoes_bp.get("/filmes/<movie_id>/avaliacoes")
@avaliacoes_bp.get("/movies/<movie_id>/reviews")
def listar_avaliacoes(movie_id):
    return jsonify(movie_reviews(movie_id, optional_user()))


@avaliacoes_bp.post("/filmes/<movie_id>/avaliacoes")
@avaliacoes_bp.post("/movies/<movie_id>/reviews")
@require_auth
def avaliar_filme(movie_id):
    result = save_review(g.current_user, movie_id, request.get_json(silent=True))
    return jsonify(result), 201
