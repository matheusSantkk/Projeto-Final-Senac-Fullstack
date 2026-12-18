import {
  formatCurrency,
  formatDateBr,
  getSnacksTotal,
  getTicketTotal,
} from "../../utils/booking";
import { BookingSteps } from "./BookingSteps";
import { CardFields } from "./CardFields";
import { PaymentSummary } from "./PaymentSummary";

export function PaymentStep({
  booking,
  currentUser,
  room,
  onSelectPayment,
  onBack,
  onSubmitOrder,
}) {
  const grandTotal =
    getTicketTotal(booking.tickets) + getSnacksTotal(booking.snacks);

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
        {booking.movie} · {formatDateBr(booking.date)} às {booking.time} ·{" "}
        {room}
      </p>

      <PaymentSummary booking={booking} grandTotal={grandTotal} />

      <form id="payment-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="form-field">
            Seu nome
            <input
              name="customer"
              autoComplete="name"
              placeholder="Nome completo"
              defaultValue={currentUser?.name || ""}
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
              defaultValue={currentUser?.email || ""}
              required
            />
          </label>
        </div>

        <fieldset className="payment-methods">
          <legend>Forma de pagamento</legend>
          <label>
            <input
              type="radio"
              name="payment"
              value="pix"
              checked={booking.payment === "pix"}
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
          <button className="button button-gold" type="submit">
            Finalizar pedido · {formatCurrency(grandTotal)}
          </button>
        </div>
      </form>
    </div>
  );
}
