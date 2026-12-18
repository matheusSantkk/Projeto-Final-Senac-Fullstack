import { useEffect, useState } from "react";
import {
  formatCurrency,
  formatDateBr,
} from "../../utils/booking";
import { getApiErrorMessage } from "../../services/api";
import { fetchOrders } from "../../services/cinemaService";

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
      {orders.map(({ order, movie, session, tickets, totals }) => (
        <article className="saved-reservation" key={order.id}>
          <strong>{movie.title}</strong>
          <span>
            {formatDateBr(session.date)} · {session.time} ·{" "}
            {tickets.length} ingresso(s) ·{" "}
            {tickets.map((ticket) => ticket.seat).join(", ")}
          </span>
          <span>
            {order.reference} · {formatCurrency(totals.total)}
          </span>
        </article>
      ))}
    </div>
  );
}
