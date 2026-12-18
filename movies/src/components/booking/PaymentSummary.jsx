import { TICKET_OPTIONS } from "../../data/cinemaData";
import { formatCurrency, getTicketPrice } from "../../utils/booking";

export function PaymentSummary({ booking, snacks, grandTotal }) {
  const selectedSnacks = snacks.filter(
    (snack) => booking.snacks[snack.id] > 0,
  );

  return (
    <div className="payment-summary">
      {TICKET_OPTIONS.filter((ticket) => booking.tickets[ticket.type] > 0).map(
        (ticket) => (
          <div key={ticket.type}>
            <span>
              {booking.tickets[ticket.type]} × {ticket.title}
            </span>
            <strong>
              {formatCurrency(
                booking.tickets[ticket.type] *
                  getTicketPrice(booking.session, ticket.type),
              )}
            </strong>
          </div>
        ),
      )}
      <div>
        <span>Assentos · {booking.seats.join(", ")}</span>
        <strong>{booking.seats.length} lugar(es)</strong>
      </div>
      {selectedSnacks.map((snack) => (
        <div key={snack.id}>
          <span>
            {booking.snacks[snack.id]} × {snack.name}
          </span>
          <strong>
            {formatCurrency(booking.snacks[snack.id] * snack.price)}
          </strong>
        </div>
      ))}
      <div className="total-line">
        <span>Total</span>
        <strong>{formatCurrency(grandTotal)}</strong>
      </div>
    </div>
  );
}
