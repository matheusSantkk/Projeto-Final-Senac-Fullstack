import { SNACKS } from "../../data/cinemaData";
import { formatCurrency, getTicketPrice } from "../../utils/booking";

export function PaymentSummary({ booking, grandTotal }) {
  const selectedSnacks = SNACKS.filter(
    (snack) => booking.snacks[snack.id] > 0,
  );

  return (
    <div className="payment-summary">
      {booking.tickets.full > 0 && (
        <div>
          <span>{booking.tickets.full} × Inteira</span>
          <strong>{formatCurrency(booking.tickets.full * getTicketPrice("full"))}</strong>
        </div>
      )}
      {booking.tickets.half > 0 && (
        <div>
          <span>{booking.tickets.half} × Meia-entrada</span>
          <strong>{formatCurrency(booking.tickets.half * getTicketPrice("half"))}</strong>
        </div>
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
        <span>Total demonstrativo</span>
        <strong>{formatCurrency(grandTotal)}</strong>
      </div>
    </div>
  );
}
