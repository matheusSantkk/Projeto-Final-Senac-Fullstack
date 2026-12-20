"""Ingresso digital: o QR Code carrega a referência do pedido para o check-in."""

import re
from datetime import datetime

from services.store import ApiError, get_store, now_utc


QR_PREFIX = "CINEMAX:"
REFERENCE_PATTERN = re.compile(r"^CM-[0-9A-F]{8}$")

STATUS_ERRORS = {
    "awaiting_group": (
        "payment_pending",
        "Ingresso bloqueado: ainda há partes do grupo sem pagamento.",
    ),
    "expired": (
        "ticket_expired",
        "Ingresso inválido: o grupo não concluiu o pagamento a tempo.",
    ),
}


def ticket_qr_payload(reference):
    return f"{QR_PREFIX}{reference}"


def parse_ticket_code(raw_code):
    code = raw_code.strip().upper() if isinstance(raw_code, str) else ""
    if code.startswith(QR_PREFIX):
        code = code[len(QR_PREFIX):]
    if not REFERENCE_PATTERN.fullmatch(code):
        raise ApiError(400, "invalid_ticket_code", "Código de ingresso inválido.")
    return code


def ticket_summary(order):
    return {
        "reference": order["order"]["reference"],
        "status": order["order"]["status"],
        "checked_in_at": order["order"].get("checked_in_at"),
        "movie": order["movie"],
        "cinema": order["cinema"],
        "session": order["session"],
        "seats": [ticket["seat"] for ticket in order["tickets"]],
        "snacks": order["snacks"],
    }


def check_in(payload):
    store = get_store()
    if not isinstance(payload, dict):
        raise ApiError(400, "invalid_body", "Envie o código do ingresso como objeto JSON.")
    reference = parse_ticket_code(payload.get("code"))
    with store.transaction():
        store.expire_groups()
        order = store.order_for_reference(reference)
        if order is None:
            raise ApiError(404, "ticket_not_found", "Ingresso não encontrado.")
        status = order["order"]["status"]
        if status == "used":
            used_at = (
                datetime.fromisoformat(order["order"]["checked_in_at"])
                .astimezone()
                .strftime("%d/%m/%Y às %H:%M")
            )
            raise ApiError(
                409,
                "ticket_already_used",
                f"Ingresso já utilizado em {used_at}.",
            )
        if status in STATUS_ERRORS:
            code, message = STATUS_ERRORS[status]
            raise ApiError(409, code, message)
        order["order"]["status"] = "used"
        order["order"]["checked_in_at"] = now_utc().isoformat(timespec="seconds")
        store.update_order(order["order"]["id"], order)
        return {"valid": True, "message": "Entrada liberada.", "ticket": ticket_summary(order)}
