import { useCallback, useMemo } from "react";
import { useApiData } from "../../hooks/useApiData";
import { fetchSeatMap } from "../../services/cinemaService";
import { formatDateBr, getTicketCount } from "../../utils/booking";
import { BookingSteps } from "./BookingSteps";

export function SeatStep({ booking, onToggleSeat, onBack, onContinue }) {
  const { session } = booking;
  const loadSeatMap = useCallback(
    (signal) => fetchSeatMap(session.id, { signal }),
    [session.id],
  );
  const { data: seatMap, isLoading, error, reload } = useApiData(loadSeatMap);

  const rows = useMemo(() => {
    if (!seatMap) return [];
    return seatMap.rows.map((row) => ({
      row,
      seats: seatMap.seats.filter((seat) => seat.row === row),
    }));
  }, [seatMap]);

  const unavailable = useMemo(
    () =>
      new Set(
        (seatMap?.seats || [])
          .filter((seat) => seat.status !== "available")
          .map((seat) => seat.label),
      ),
    [seatMap],
  );

  const ticketCount = getTicketCount(booking.tickets);
  const conflictingSeats = booking.seats.filter((seat) => unavailable.has(seat));
  const selectionComplete = booking.seats.length >= ticketCount;
  const selectedSummary = booking.seats.length
    ? booking.seats.join(", ")
    : "Nenhum assento selecionado";

  return (
    <div className="booking-flow">
      <BookingSteps step={3} />
      <p className="booking-intro">
        {formatDateBr(session.date)} · {session.time} · {session.cinema.name} ·{" "}
        {session.room.name}
      </p>

      {isLoading ? (
        <p role="status">Carregando mapa de assentos...</p>
      ) : error ? (
        <div role="alert">
          <p className="form-error">{error}</p>
          <button className="button button-outline" type="button" onClick={reload}>
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          <div className="screen" aria-label="Tela do cinema">
            TELA
          </div>
          <div className="seat-map">
            {rows.map(({ row, seats }) => (
              <div className="seat-row" aria-label={`Fileira ${row}`} key={row}>
                <span className="row-label">{row}</span>
                {seats.map((seat) => {
                  const isOccupied = unavailable.has(seat.label);
                  const isSelected = booking.seats.includes(seat.label);
                  const isLimitReached = selectionComplete && !isSelected;
                  const statusLabel =
                    isOccupied && isSelected
                      ? ", indisponível, clique para remover"
                      : isOccupied
                        ? ", ocupado"
                        : isSelected
                          ? ", selecionado"
                          : isLimitReached
                            ? ", quantidade de ingressos completa"
                            : ", disponível";

                  return (
                    <button
                      key={seat.label}
                      className={`seat${isOccupied ? " occupied" : ""}${isSelected ? " selected" : ""}`}
                      type="button"
                      aria-label={`Assento ${seat.label}${statusLabel}`}
                      aria-pressed={isSelected}
                      disabled={(isOccupied && !isSelected) || isLimitReached}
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
        </>
      )}

      <div className="booking-summary-line">
        <span>Assentos selecionados</span>
        <strong>
          {booking.seats.length} de {ticketCount} · {selectedSummary}
        </strong>
      </div>
      {conflictingSeats.length > 0 ? (
        <p className="form-error" role="alert">
          Assento(s) {conflictingSeats.join(", ")} não estão mais disponíveis.
          Remova-os e escolha outros.
        </p>
      ) : (
        <p className="demo-note">
          Selecione exatamente {ticketCount} assento(s) para os ingressos
          escolhidos.
        </p>
      )}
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
            conflictingSeats.length > 0 ||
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
