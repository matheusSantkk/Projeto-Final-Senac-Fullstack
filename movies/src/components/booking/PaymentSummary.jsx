import { formatCents, formatCurrency } from "../../utils/booking";

export function PaymentSummary({
  booking,
  session,
  snacks,
  grandTotal,
  discountCents = 0,
  pointsUsed = 0,
  amountDueCents,
  participants = 1,
  payNowCents,
}) {
  const selectedSnacks = snacks.filter(
    (snack) => booking.snacks[snack.id] > 0,
  );
  const ticketPrices = session.ticket_prices;

  return (
    <div className="payment-summary">
      {booking.tickets.full > 0 && (
        <div>
          <span>{booking.tickets.full} × Inteira</span>
          <strong>
            {formatCurrency(
              (booking.tickets.full * ticketPrices.full_cents) / 100,
            )}
          </strong>
        </div>
      )}
      {booking.tickets.half > 0 && (
        <div>
          <span>{booking.tickets.half} × Meia-entrada</span>
          <strong>
            {formatCurrency(
              (booking.tickets.half * ticketPrices.half_cents) / 100,
            )}
          </strong>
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
      {discountCents > 0 && (
        <div className="discount-line">
          <span>Desconto · {pointsUsed} ponto(s)</span>
          <strong>− {formatCents(discountCents)}</strong>
        </div>
      )}
      <div className="total-line">
        <span>Total demonstrativo</span>
        <strong>
          {formatCents(amountDueCents ?? Math.round(grandTotal * 100))}
        </strong>
      </div>
      {participants > 1 && (
        <div>
          <span>Sua parte agora · conta dividida em {participants}</span>
          <strong>{formatCents(payNowCents)}</strong>
        </div>
      )}
    </div>
  );
}
