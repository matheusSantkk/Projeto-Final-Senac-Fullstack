from flask import Blueprint, g, jsonify, request

from services.grupos import get_group, pay_group_share
from services.store import require_auth


grupos_bp = Blueprint("grupos", __name__)


@grupos_bp.get("/grupos/<code>")
@require_auth
def consultar_grupo(code):
    return jsonify(get_group(g.current_user["id"], code))


@grupos_bp.post("/grupos/<code>/pagar")
@require_auth
def pagar_parte(code):
    return jsonify(
        pay_group_share(g.current_user["id"], code, request.get_json(silent=True))
    )
