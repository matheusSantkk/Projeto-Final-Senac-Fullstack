import { PAYMENT_OPTIONS } from "../../data/cinemaData";
import {
  formatCurrency,
  formatDateBr,
  getSnacksTotal,
  getTicketTotal,
} from "../../utils/booking";
import { BookingSteps } from "./BookingSteps";
import { CardFields } from "./CardFields";
import { PaymentSummary } from "./PaymentSummary";

const PAYMENT_DETAILS = {
  pix: "O pagamento via Pix é simulado. Nenhum QR Code real será gerado.",
  cash: "Pague na bilheteria ao retirar os ingressos. Nesta demonstração nada é cobrado.",
};

export function PaymentStep({
  booking,
  snacks,
  currentUser,
  isSubmitting,
  error,
  onRecover,
  onSelectPayment,
  onBack,
  onSubmitOrder,
}) {
  const { session } = booking;
  // Valor exibido como prévia; o total oficial é calculado pela API.
  const grandTotal =
    getTicketTotal(session, booking.tickets) +
    getSnacksTotal(snacks, booking.snacks);

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    onSubmitOrder();
  };

  return (
    <div className="booking-flow">
      <BookingSteps step={5} />
      <p className="booking-intro">
        {booking.movie} · {formatDateBr(session.date)} às {session.time} ·{" "}
        {session.cinema.name} · {session.room.name}
      </p>

      <PaymentSummary booking={booking} snacks={snacks} grandTotal={grandTotal} />

      <form id="payment-form" onSubmit={handleSubmit}>
        {currentUser && (
          <p className="demo-note">
            Pedido em nome de {currentUser.name} ({currentUser.email}).
          </p>
        )}

        <fieldset className="payment-methods">
          <legend>Forma de pagamento</legend>
          {PAYMENT_OPTIONS.map((option) => (
            <label key={option.value}>
              <input
                type="radio"
                name="payment"
                value={option.value}
                checked={booking.payment === option.value}
                onChange={(event) => onSelectPayment(event.target.value)}
              />{" "}
              {option.label}
            </label>
          ))}
        </fieldset>

        <div id="payment-fields">
          {booking.payment === "card" ? (
            <CardFields />
          ) : (
            <div className="pix-demo">
              {booking.payment === "pix" && <span className="pix-mark">PIX</span>}
              <span>{PAYMENT_DETAILS[booking.payment]}</span>
            </div>
          )}
        </div>

        <p className="demo-note payment-warning">
          Protótipo: não use dados reais. O pagamento é simulado, os dados do
          cartão não são enviados e nenhuma transação é realizada.
        </p>

        {error && (
          <div className="order-error" role="alert">
            <p className="form-error">{error.message}</p>
            {error.recovery && (
              <button
                className="button button-outline"
                type="button"
                onClick={() => onRecover(error.recovery)}
              >
                {error.recovery.label}
              </button>
            )}
          </div>
        )}

        <div className="flow-actions">
          <button
            className="button button-outline"
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
          >
            Voltar
          </button>
          <button
            className="button button-gold"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Enviando pedido..."
              : `Finalizar pedido · ${formatCurrency(grandTotal)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
