import { TICKET_OPTIONS } from "../../data/cinemaData";
import {
  formatCurrency,
  formatDateBr,
  getTicketCount,
  getTicketPrice,
  getTicketTotal,
} from "../../utils/booking";
import { QuantityControl } from "../ui/QuantityControl";
import { BookingSteps } from "./BookingSteps";

export function TicketStep({
  booking,
  onChangeQuantity,
  onBack,
  onContinue,
}) {
  const { session } = booking;
  const ticketCount = getTicketCount(booking.tickets);
  const ticketTotal = getTicketTotal(session, booking.tickets);

  return (
    <div className="booking-flow">
      <BookingSteps step={2} />
      <p className="booking-intro">
        {booking.movie} · {formatDateBr(session.date)} às {session.time} ·{" "}
        {session.cinema.name}
      </p>
      <div className="ticket-list">
        {TICKET_OPTIONS.map((ticket) => (
          <article className="ticket-option" key={ticket.type}>
            <div>
              <h3>{ticket.title}</h3>
              <p>{ticket.detail}</p>
              <strong>{formatCurrency(getTicketPrice(session, ticket.type))}</strong>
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
        Máximo de 8 ingressos por pedido. A meia-entrada exige comprovação na
        entrada.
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
