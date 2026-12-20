import { formatCents, formatDateBr } from "../../utils/booking";
import { GroupShareCard } from "../tickets/GroupShareCard";
import { TicketQr } from "../tickets/TicketQr";

export function ConfirmationStep({ confirmation, onClose }) {
  const { order, email, name, purchasedSnacks, purchasedTickets } = confirmation;
  const isGroup = order.order.status === "awaiting_group";
  const seats = order.tickets.map((ticket) => ticket.seat);

  return (
    <>
      <h3 className="success-heading">
        {isGroup ? "Sua parte foi paga!" : "Pedido confirmado!"}
      </h3>
      <p>
        {isGroup
          ? `Obrigado, ${name}. Os assentos de ${order.movie.title} estão guardados. Envie o link abaixo para os amigos pagarem a parte deles.`
          : `Obrigado, ${name}. O pedido ${order.order.reference} para ${order.movie.title} foi registrado na sua conta.`}
      </p>

      {isGroup ? (
        <GroupShareCard group={order.group} />
      ) : (
        <TicketQr value={order.ticket_qr} reference={order.order.reference} />
      )}

      <div className="confirmation-summary">
        <p>
          Sessão: {formatDateBr(order.session.date)} às {order.session.time}
        </p>
        <p>Ingressos: {purchasedTickets}</p>
        <p>Assentos: {seats.join(", ")}</p>
        <p>Comidas: {purchasedSnacks}</p>
        {order.totals.discount_cents > 0 && (
          <p>
            Desconto com pontos: {formatCents(order.totals.discount_cents)} (
            {order.loyalty.points_used} pontos)
          </p>
        )}
        <p>Total simulado: {formatCents(order.totals.amount_due_cents)}</p>
        {isGroup && <p>Você pagou: {formatCents(order.payment.amount_cents)}</p>}
        <p>
          Pontos CineMax ganhos: <strong>+{order.loyalty.points_earned}</strong>
        </p>
        <p>E-mail informado: {email}</p>
        <p>Pagamento simulado — nenhum valor foi cobrado.</p>
      </div>
      <button className="button button-gold" type="button" onClick={onClose}>
        Concluir
      </button>
    </>
  );
}
