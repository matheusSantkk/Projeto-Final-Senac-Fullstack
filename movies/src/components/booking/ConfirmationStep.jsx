import { formatCurrency, formatDateBr } from "../../utils/booking";

export function ConfirmationStep({ confirmation, onClose }) {
  const { reservation, email, name, purchasedSnacks, purchasedTickets } =
    confirmation;

  return (
    <>
      <h3 className="success-heading">Pedido confirmado!</h3>
      <p>
        Obrigado, {name}. O pedido {reservation.reference} para{" "}
        {reservation.movie} foi registrado na sua conta.
      </p>
      <div className="confirmation-summary">
        <p>
          Sessão: {formatDateBr(reservation.date)} às {reservation.time}
        </p>
        <p>Ingressos: {purchasedTickets}</p>
        <p>Assentos: {reservation.seats.join(", ")}</p>
        <p>Comidas: {purchasedSnacks}</p>
        <p>Total simulado: {formatCurrency(reservation.total)}</p>
        <p>E-mail informado: {email}</p>
        <p>Pagamento simulado — nenhum valor foi cobrado.</p>
      </div>
      <button className="button button-gold" type="button" onClick={onClose}>
        Concluir
      </button>
    </>
  );
}
