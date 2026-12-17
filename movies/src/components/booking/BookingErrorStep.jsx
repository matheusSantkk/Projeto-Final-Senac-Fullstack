export function BookingErrorStep({ message, canRetryPayment, onRetryPayment }) {
  return (
    <>
      <p role="alert">{message}</p>
      {canRetryPayment && (
        <button
          className="button button-outline"
          type="button"
          onClick={onRetryPayment}
        >
          Voltar ao pagamento
        </button>
      )}
    </>
  );
}
