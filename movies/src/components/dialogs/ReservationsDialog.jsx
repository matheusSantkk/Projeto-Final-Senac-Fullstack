import { useEffect, useState } from "react";
import {
  ORDER_STATUS_LABELS,
  formatCents,
  formatDateBr,
  formatDateTimeBr,
} from "../../utils/booking";
import { getApiErrorMessage } from "../../services/api";
import { fetchOrders } from "../../services/cinemaService";
import { GroupShareCard } from "../tickets/GroupShareCard";
import { TicketQr } from "../tickets/TicketQr";

function OrderCard({ order: orderData }) {
  const [showTicket, setShowTicket] = useState(false);
  const { order, movie, session, tickets, totals, group, ticket_qr } = orderData;
  const amount = totals.amount_due_cents ?? totals.total_cents;

  return (
    <article className="saved-reservation">
      <div className="saved-reservation-heading">
        <strong>{movie.title}</strong>
        <span className={`status-badge status-${order.status}`}>
          {ORDER_STATUS_LABELS[order.status] || order.status}
        </span>
      </div>
      <span>
        {formatDateBr(session.date)} · {session.time} · {tickets.length}{" "}
        ingresso(s) · {tickets.map((ticket) => ticket.seat).join(", ")}
      </span>
      <span>
        {order.reference} · {formatCents(amount)}
      </span>

      {order.status === "confirmed" && (
        <>
          <button
            className="button button-quiet ticket-toggle"
            type="button"
            aria-expanded={showTicket}
            onClick={() => setShowTicket((previous) => !previous)}
          >
            {showTicket ? "Ocultar ingresso" : "Ver ingresso (QR Code)"}
          </button>
          {showTicket && <TicketQr value={ticket_qr} reference={order.reference} />}
        </>
      )}
      {order.status === "used" && order.checked_in_at && (
        <span>Entrada registrada em {formatDateTimeBr(order.checked_in_at)}.</span>
      )}
      {group && order.status === "awaiting_group" && <GroupShareCard group={group} />}
    </article>
  );
}

export function ReservationsDialog({ currentUser }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(currentUser));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    fetchOrders()
      .then((result) => {
        if (active) setOrders(result);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser]);

  if (!currentUser) return <p>Entre na sua conta para consultar seus pedidos.</p>;
  if (isLoading) return <p>Carregando seus pedidos...</p>;
  if (error) return <p role="alert">{error}</p>;

  if (!orders.length) {
    return (
      <p>Seus pedidos aparecerão aqui depois de concluir uma compra.</p>
    );
  }

  return (
    <div className="reservation-list" id="reservation-list">
      {orders.map((order) => (
        <OrderCard key={order.order.id} order={order} />
      ))}
    </div>
  );
}
