import {
  formatCurrency,
  formatDateBr,
  getTicketCount,
  getTicketTotal,
} from "../../utils/booking";
import { QuantityControl } from "../ui/QuantityControl";
import { BookingSteps } from "./BookingSteps";

export function TicketStep({
  booking,
  session,
  onChangeQuantity,
  onBack,
  onContinue,
}) {
  const ticketCount = getTicketCount(booking.tickets);
  const ticketTotal = getTicketTotal(booking.tickets, session.ticket_prices);
  const ticketOptions = [
    {
      type: "full",
      title: "Inteira",
      detail: "Ingresso integral",
      price: session.ticket_prices.full_cents / 100,
    },
    {
      type: "half",
      title: "Meia-entrada",
      detail: "Mediante comprovação na entrada",
      price: session.ticket_prices.half_cents / 100,
    },
  ];

  return (
    <div className="booking-flow">
      <BookingSteps step={2} />
      <p className="booking-intro">
        {booking.movie} · {formatDateBr(session.date)} às {session.time}
      </p>
      <div className="ticket-list">
        {ticketOptions.map((ticket) => (
          <article className="ticket-option" key={ticket.type}>
            <div>
              <h3>{ticket.title}</h3>
              <p>{ticket.detail}</p>
              <strong>{formatCurrency(ticket.price)}</strong>
            </div>
            <QuantityControl
              value={booking.tickets[ticket.type]}
              groupLabel={`Quantidade de ingressos ${ticket.title}`}
              decreaseLabel={`Remover ingresso ${ticket.title}`}
              increaseLabel={`Adicionar ingresso ${ticket.title}`}
              disableDecrease={booking.tickets[ticket.type] === 0}
              disableIncrease={ticketCount >= 8}
              onDecrease={() => onChangeQuantity(ticket.type, -1)}
              onIncrease={() => onChangeQuantity(ticket.type, 1)}
            />
          </article>
        ))}
      </div>
      <div className="booking-summary-line">
        <span>Ingressos selecionados</span>
        <strong>
          {ticketCount} · {formatCurrency(ticketTotal)}
        </strong>
      </div>
      <p className="demo-note">
        A meia-entrada é ilustrativa e exige comprovação conforme as regras
        aplicáveis ao cinema.
      </p>
      <div className="flow-actions">
        <button className="button button-outline" type="button" onClick={onBack}>
          Voltar
        </button>
        <button
          className="button button-gold"
          type="button"
          disabled={ticketCount === 0}
          onClick={onContinue}
        >
          Escolher assentos
        </button>
      </div>
    </div>
  );
}
