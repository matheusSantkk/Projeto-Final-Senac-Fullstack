import {
  formatCurrency,
  formatDateBr,
  readReservations,
} from "../../utils/booking";

export function ReservationsDialog() {
  let reservations = [];
  let loadError = false;

  try {
    reservations = readReservations();
  } catch {
    loadError = true;
  }

  if (loadError) {
    return (
      <p role="alert">
        Não foi possível carregar suas reservas salvas. O armazenamento local
        pode estar indisponível.
      </p>
    );
  }

  if (!reservations.length) {
    return (
      <>
        <p>
          Suas reservas de demonstração aparecerão aqui depois de concluir um
          pedido.
        </p>
        <p className="demo-note">
          As informações ficam armazenadas apenas neste navegador.
        </p>
      </>
    );
  }

  return (
    <>
      <div className="reservation-list" id="reservation-list">
        {reservations.map((reservation) => {
          const ticketSummary = reservation.tickets
            ? `${reservation.tickets.full || 0} inteira(s), ${reservation.tickets.half || 0} meia(s)`
            : `${reservation.seats.length} ingresso(s)`;

          return (
            <article className="saved-reservation" key={reservation.reference}>
              <strong>{reservation.movie}</strong>
              <span>
                {formatDateBr(reservation.date)} · {reservation.time} ·{" "}
                {ticketSummary} · {reservation.seats.join(", ")}
              </span>
              <span>
                {reservation.reference} · {formatCurrency(reservation.total)}
              </span>
            </article>
          );
        })}
      </div>
      <p className="demo-note">
        Reservas de demonstração salvas apenas neste navegador; não são
        ingressos válidos.
      </p>
    </>
  );
}
