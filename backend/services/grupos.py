"""Compra em grupo: cada amigo paga a própria parte pelo código do grupo."""

import re

from services.fidelidade import award_points
from services.pagamentos import simulate_payment
from services.reservas import first_name_and_initial
from services.store import ApiError, get_store


GROUP_CODE_PATTERN = re.compile(r"^GR-[0-9A-F]{6}$")


def normalize_code(code):
    code = code.strip().upper() if isinstance(code, str) else ""
    if not GROUP_CODE_PATTERN.fullmatch(code):
        raise ApiError(400, "invalid_group_code", "Código de grupo inválido.")
    return code


def load_group_order(store, code):
    order_id = store.group_order_id(code)
    order = store.get_order(order_id) if order_id else None
    if order is None or not order.get("group"):
        raise ApiError(404, "group_not_found", "Grupo não encontrado.")
    return order


def group_view(order, user_id, is_participant):
    group = order["group"]
    pending = [share for share in group["shares"] if share["status"] == "pending"]
    return {
        "code": group["code"],
        "status": group["status"],
        "deadline": group["deadline"],
        "participants": group["participants"],
        "shares": group["shares"],
        "paid_count": sum(1 for share in group["shares"] if share["status"] == "paid"),
        "next_share_cents": pending[0]["amount_cents"] if pending else None,
        "is_organizer": order["user_id"] == user_id,
        "is_participant": is_participant,
        "can_pay": group["status"] == "pending" and bool(pending) and not is_participant,
        "order": {
            "reference": order["order"]["reference"],
            "status": order["order"]["status"],
        },
        "movie": order["movie"],
        "cinema": order["cinema"],
        "session": order["session"],
        "seats": [ticket["seat"] for ticket in order["tickets"]],
        "totals": order["totals"],
    }


def get_group(user_id, code):
    store = get_store()
    code = normalize_code(code)
    store.expire_groups()
    order = load_group_order(store, code)
    is_participant = store.order_for_user(user_id, order["order"]["id"]) is not None
    return group_view(order, user_id, is_participant)


def pay_group_share(user_id, code, payload):
    store = get_store()
    code = normalize_code(code)
    if payload is None:
        payload = {}
    if not isinstance(payload, dict):
        raise ApiError(400, "invalid_body", "Envie os dados do pagamento como objeto JSON.")

    with store.transaction():
        store.expire_groups()
        order = load_group_order(store, code)
        group = order["group"]
        if group["status"] == "expired":
            raise ApiError(
                409,
                "group_expired",
                "O prazo do grupo terminou e os assentos foram liberados.",
            )
        if group["status"] == "complete":
            raise ApiError(409, "group_complete", "Todas as partes deste grupo já foram pagas.")
        if store.order_for_user(user_id, order["order"]["id"]) is not None:
            raise ApiError(409, "already_paid", "Você já participa deste grupo.")

        share = next(item for item in group["shares"] if item["status"] == "pending")
        payment = simulate_payment(
            payload.get("payment_method", "pix"),
            share["amount_cents"],
            payload.get("payment_simulation", "approved"),
        )
        if payment["status"] == "refused":
            raise ApiError(
                402,
                "payment_refused",
                "O pagamento foi recusado na simulação. Sua parte continua pendente.",
            )

        user = store.user_for_id(user_id)
        share["status"] = "paid"
        share["payer_name"] = first_name_and_initial(user["name"])
        store.add_participant(order["order"]["id"], user_id)
        points = award_points(
            store,
            user_id,
            share["amount_cents"],
            order["order"]["id"],
            f"Parte do grupo {code}",
        )
        if all(item["status"] == "paid" for item in group["shares"]):
            group["status"] = "complete"
            order["order"]["status"] = "confirmed"
            store.set_group_status(code, "complete")
        store.update_order(order["order"]["id"], order)

        view = group_view(order, user_id, True)
        view["payment"] = payment
        view["points_earned"] = points
        return view
