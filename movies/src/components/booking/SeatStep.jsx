import { formatDateBr, getTicketCount } from "../../utils/booking";
import { BookingSteps } from "./BookingSteps";

export function SeatStep({
  booking,
  session,
  seatMap,
  isLoading,
  error,
  onToggleSeat,
  onBack,
  onContinue,
}) {
  const ticketCount = getTicketCount(booking.tickets);
  const selectionComplete = booking.seats.length >= ticketCount;
  const selectedSummary = booking.seats.length
    ? booking.seats.join(", ")
    : "Nenhum assento selecionado";

  return (
    <div className="booking-flow">
      <BookingSteps step={3} />
      <p className="booking-intro">
        {formatDateBr(session.date)} · {session.time} · {session.room.name}
      </p>
      {error && <p role="alert">{error}</p>}
      {isLoading && <p>Carregando disponibilidade dos assentos...</p>}
      <div className="screen" aria-label="Tela do cinema">
        TELA
      </div>
      {seatMap && (
        <div className="seat-map">
          {seatMap.rows.map((row) => (
            <div className="seat-row" aria-label={`Fileira ${row}`} key={row}>
              <span className="row-label">{row}</span>
              {seatMap.seats
                .filter((seat) => seat.row === row)
                .map((seat) => {
                  const isSelected = booking.seats.includes(seat.label);
                  const unavailable = seat.status !== "available";
                  const isLimitReached = selectionComplete && !isSelected;
                  const statusLabel = unavailable
                    ? ", indisponível"
                    : isSelected
                      ? ", selecionado"
                      : isLimitReached
                        ? ", quantidade de ingressos completa"
                        : ", disponível";
                  return (
                    <button
                      key={seat.label}
                      className={`seat${unavailable ? " occupied" : ""}${isSelected ? " selected" : ""}`}
                      type="button"
                      aria-label={`Assento ${seat.label}${statusLabel}`}
                      aria-pressed={isSelected}
                      disabled={unavailable || isLimitReached}
                      onClick={() => onToggleSeat(seat.label)}
                    >
                      {seat.number}
                    </button>
                  );
                })}
              <span className="row-label">{row}</span>
            </div>
          ))}
        </div>
      )}
      <div className="seat-legend">
        <span>
          <i></i> Disponível
        </span>
        <span>
          <i className="legend-selected"></i> Selecionado
        </span>
        <span>
          <i className="legend-occupied"></i> Indisponível
        </span>
      </div>
      <div className="booking-summary-line">
        <span>Assentos selecionados</span>
        <strong>
          {booking.seats.length} de {ticketCount} · {selectedSummary}
        </strong>
      </div>
      <p className="demo-note">
        Selecione exatamente {ticketCount} assento(s) para os ingressos
        escolhidos.
      </p>
      <div className="flow-actions">
        <button className="button button-outline" type="button" onClick={onBack}>
          Voltar aos ingressos
        </button>
        <button
          className="button button-gold"
          type="button"
          disabled={
            isLoading ||
            Boolean(error) ||
            booking.seats.length !== ticketCount
          }
          onClick={onContinue}
        >
          Escolher combos
        </button>
      </div>
    </div>
  );
}
