import { formatCurrency, formatDateBr } from "../../utils/booking";

const TICKET_LABELS = { full: "inteira(s)", half: "meia(s)" };

export function ConfirmationStep({ order, onClose }) {
  const ticketCounts = order.tickets.reduce((counts, ticket) => {
    counts[ticket.type] = (counts[ticket.type] || 0) + 1;
    return counts;
  }, {});
  const purchasedTickets = Object.entries(ticketCounts)
    .map(([type, count]) => `${count} ${TICKET_LABELS[type] || type}`)
    .join(" e ");
  const purchasedSnacks =
    order.snacks.map((item) => `${item.quantity} × ${item.name}`).join(", ") ||
    "Nenhum";

  return (
    <>
      <h3 className="success-heading">Pedido confirmado!</h3>
      <p>
        Pedido {order.order.reference} para {order.movie.title} registrado com
        sucesso.
      </p>
      <div className="confirmation-summary">
        <p>
          Sessão: {formatDateBr(order.session.date)} às {order.session.time}
        </p>
        <p>
          Local: {order.cinema.name} · {order.session.room.name}
        </p>
        <p>Ingressos: {purchasedTickets}</p>
        <p>Assentos: {order.tickets.map((ticket) => ticket.seat).join(", ")}</p>
        <p>Comidas: {purchasedSnacks}</p>
        <p>Total: {formatCurrency(order.totals.total)}</p>
        <p>{order.payment.message}</p>
      </div>
      <button className="button button-gold" type="button" onClick={onClose}>
        Concluir
      </button>
    </>
  );
}
