from flask import Blueprint, g, jsonify

from services.fidelidade import loyalty_summary
from services.store import get_store, require_auth


fidelidade_bp = Blueprint("fidelidade", __name__)


@fidelidade_bp.get("/me/fidelidade")
@fidelidade_bp.get("/me/loyalty")
@require_auth
def meus_pontos():
    return jsonify(loyalty_summary(get_store(), g.current_user["id"]))
