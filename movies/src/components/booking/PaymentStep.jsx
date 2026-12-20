import {
  POINT_VALUE_CENTS,
  formatCents,
  formatDateBr,
  getSnacksTotal,
  getTicketCount,
  getTicketTotal,
  splitAmount,
} from "../../utils/booking";
import { BookingSteps } from "./BookingSteps";
import { CardFields } from "./CardFields";
import { LoyaltyOption, SplitOption } from "./PaymentExtras";
import { PaymentSummary } from "./PaymentSummary";

export function PaymentStep({
  booking,
  session,
  snacks,
  room,
  isSubmitting,
  error,
  onSelectPayment,
  onUpdateBooking,
  onBack,
  onSubmitOrder,
}) {
  const grandTotal =
    getTicketTotal(booking.tickets, session.ticket_prices) +
    getSnacksTotal(booking.snacks, snacks);
  const totalCents = Math.round(grandTotal * 100);
  const maxUsablePoints = Math.floor(totalCents / POINT_VALUE_CENTS);
  const pointsUsed = Math.min(booking.pointsToUse, maxUsablePoints);
  const discountCents = pointsUsed * POINT_VALUE_CENTS;
  const amountDueCents = totalCents - discountCents;
  const ticketCount = getTicketCount(booking.tickets);
  const participants = Math.min(booking.splitParticipants, ticketCount) || 1;
  const shares = splitAmount(amountDueCents, participants);
  const payNowCents = shares[0];

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    onSubmitOrder({
      customerName: String(formData.get("customer")),
      customerEmail: String(formData.get("email")),
      grandTotal,
    });
  };

  return (
    <div className="booking-flow">
      <BookingSteps step={5} />
      <p className="booking-intro">
        {booking.movie} · {formatDateBr(session.date)} às {session.time} ·{" "}
        {room}
      </p>

      <PaymentSummary
        booking={booking}
        session={session}
        snacks={snacks}
        grandTotal={grandTotal}
        discountCents={discountCents}
        pointsUsed={pointsUsed}
        amountDueCents={amountDueCents}
        participants={participants}
        payNowCents={payNowCents}
      />
      {error && <p role="alert">{error}</p>}

      <form id="payment-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="form-field">
            Seu nome
            <input
              name="customer"
              autoComplete="name"
              placeholder="Nome completo"
              required
            />
          </label>
          <label className="form-field">
            E-mail
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="voce@email.com"
              required
            />
          </label>
        </div>

        <LoyaltyOption
          pointsToUse={booking.pointsToUse}
          maxUsablePoints={maxUsablePoints}
          disabled={isSubmitting}
          onChange={(pointsToUse) =>
            onUpdateBooking((previous) => ({ ...previous, pointsToUse }))
          }
        />

        <SplitOption
          ticketCount={ticketCount}
          participants={participants}
          shares={shares}
          disabled={isSubmitting}
          onChange={(splitParticipants) =>
            onUpdateBooking((previous) => ({ ...previous, splitParticipants }))
          }
        />

        <fieldset className="payment-methods">
          <legend>Forma de pagamento</legend>
          <label>
            <input
              type="radio"
              name="payment"
              value="pix"
              checked={booking.payment === "pix"}
              disabled={isSubmitting}
              onChange={(event) => onSelectPayment(event.target.value)}
            />{" "}
            Pix demonstrativo
          </label>
          <label>
            <input
              type="radio"
              name="payment"
              value="card"
              checked={booking.payment === "card"}
              disabled={isSubmitting}
              onChange={(event) => onSelectPayment(event.target.value)}
            />{" "}
            Cartão de demonstração
          </label>
        </fieldset>

        <div id="payment-fields">
          {booking.payment === "card" ? (
            <CardFields />
          ) : (
            <div className="pix-demo">
              <span className="pix-mark">PIX</span>
              <span>
                O pagamento será apenas simulado. Nenhum QR Code real será
                gerado.
              </span>
            </div>
          )}
        </div>

        <p className="demo-note payment-warning">
          Protótipo: não use dados reais. O pagamento é simulado e nenhuma
          transação será realizada.
        </p>

        <div className="flow-actions">
          <button
            className="button button-outline"
            type="button"
            onClick={onBack}
          >
            Voltar
          </button>
          <button
            className="button button-gold"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Processando pedido..."
              : participants > 1
                ? `Pagar minha parte · ${formatCents(payNowCents)}`
                : `Finalizar pedido · ${formatCents(payNowCents)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
