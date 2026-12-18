import { useCallback } from "react";
import { useApiData } from "../../hooks/useApiData";
import { fetchMyOrders } from "../../services/cinemaService";
import { formatCurrency, formatDateBr } from "../../utils/booking";

function OrdersList() {
  const loadOrders = useCallback((signal) => fetchMyOrders({ signal }), []);
  const { data: orders, isLoading, error, reload } = useApiData(loadOrders);

  if (isLoading) {
    return <p role="status">Carregando suas reservas...</p>;
  }

  if (error) {
    return (
      <div role="alert">
        <p className="form-error">{error}</p>
        <button className="button button-outline" type="button" onClick={reload}>
          Tentar novamente
        </button>
      </div>
    );
  }

  if (!orders.length) {
    return (
      <p>Suas reservas aparecerão aqui depois de concluir um pedido.</p>
    );
  }

  return (
    <>
      <div className="reservation-list" id="reservation-list">
        {orders.map((order) => {
          const seats = order.tickets.map((ticket) => ticket.seat).join(", ");
          return (
            <article className="saved-reservation" key={order.order.id}>
              <strong>{order.movie.title}</strong>
              <span>
                {formatDateBr(order.session.date)} · {order.session.time} ·{" "}
                {order.cinema.name} · {order.session.room.name}
              </span>
              <span>
                {order.tickets.length} ingresso(s) · {seats}
              </span>
              <span>
                {order.order.reference} · {formatCurrency(order.totals.total)}
              </span>
            </article>
          );
        })}
      </div>
      <p className="demo-note">
        Os dados ficam na memória da API e são apagados quando o servidor é
        reiniciado.
      </p>
    </>
  );
}

export function ReservationsDialog({ currentUser, onLogin }) {
  if (!currentUser) {
    return (
      <>
        <p>Entre na sua conta para ver suas reservas.</p>
        <button className="button button-gold" type="button" onClick={onLogin}>
          Entrar
        </button>
      </>
    );
  }

  return <OrdersList />;
}
