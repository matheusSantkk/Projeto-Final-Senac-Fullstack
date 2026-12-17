import { BASE_OCCUPIED_SEATS, SEAT_ROWS } from "../../data/cinemaData";
import {
  formatDateBr,
  getReservedSeats,
  getTicketCount,
} from "../../utils/booking";
import { BookingSteps } from "./BookingSteps";

export function SeatStep({ booking, room, onToggleSeat, onBack, onContinue }) {
  let reservedSeats;
  try {
    reservedSeats = getReservedSeats(booking.movie, booking.date, booking.time);
  } catch {
    return (
      <p role="alert">
        Não foi possível carregar os assentos salvos. Verifique o armazenamento do
        navegador e tente novamente.
      </p>
    );
  }

  const ticketCount = getTicketCount(booking.tickets);
  const occupied = new Set([...BASE_OCCUPIED_SEATS, ...reservedSeats]);
  const selectionComplete = booking.seats.length >= ticketCount;
  const selectedSummary = booking.seats.length
    ? booking.seats.join(", ")
    : "Nenhum assento selecionado";

  return (
    <div className="booking-flow">
      <BookingSteps step={3} />
      <p className="booking-intro">
        {formatDateBr(booking.date)} · {booking.time} · {room}
      </p>
      <div className="screen" aria-label="Tela do cinema">
        TELA
      </div>
      <div className="seat-map">
        {SEAT_ROWS.map((row) => (
          <div className="seat-row" aria-label={`Fileira ${row}`} key={row}>
            <span className="row-label">{row}</span>
            {Array.from({ length: 8 }, (_, index) => {
              const seat = `${row}${index + 1}`;
              const isOccupied = occupied.has(seat);
              const isSelected = booking.seats.includes(seat);
              const isLimitReached = selectionComplete && !isSelected;
              const statusLabel = isOccupied
                ? ", ocupado"
                : isSelected
                  ? ", selecionado"
                  : isLimitReached
                    ? ", quantidade de ingressos completa"
                    : ", disponível";

              return (
                <button
                  key={seat}
                  className={`seat${isOccupied ? " occupied" : ""}${isSelected ? " selected" : ""}`}
                  type="button"
                  aria-label={`Assento ${seat}${statusLabel}`}
                  aria-pressed={isSelected}
                  disabled={isOccupied || isLimitReached}
                  onClick={() => onToggleSeat(seat)}
                >
                  {index + 1}
                </button>
              );
            })}
            <span className="row-label">{row}</span>
          </div>
        ))}
      </div>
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
          disabled={booking.seats.length !== ticketCount}
          onClick={onContinue}
        >
          Escolher combos
        </button>
      </div>
    </div>
  );
}
