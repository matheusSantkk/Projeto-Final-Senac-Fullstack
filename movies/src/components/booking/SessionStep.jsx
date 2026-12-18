import { useMemo } from "react";
import { makeDateOptions } from "../../utils/booking";
import { BookingSteps } from "./BookingSteps";

export function SessionStep({
  sessions,
  selectedDate,
  isLoading,
  error,
  onSelectDate,
  onSelectSession,
}) {
  const dateOptions = useMemo(() => makeDateOptions(sessions), [sessions]);
  const sessionsForDate = sessions.filter(
    (session) => session.date === selectedDate,
  );

  return (
    <div className="booking-flow">
      <BookingSteps step={1} />
      <p className="booking-intro">
        Escolha o dia e o horário da sessão.
      </p>
      {error && <p role="alert">{error}</p>}
      {isLoading && <p>Carregando sessões disponíveis...</p>}
      <h3 className="booking-label">Escolha o dia</h3>
      <div className="date-options">
        {dateOptions.map((date) => {
          const isSelected = selectedDate === date.value;
          return (
            <button
              key={date.value}
              className={`date-option${isSelected ? " selected" : ""}`}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectDate(date.value)}
            >
              {date.label}
            </button>
          );
        })}
      </div>
      <h3 className="booking-label">Horários disponíveis</h3>
      <div className="session-list">
        {sessionsForDate.map((session) => (
          <button
            key={session.id}
            className="session-time"
            type="button"
            onClick={() => onSelectSession(session)}
          >
            {session.time}
            <span>
              {" "}
              · {session.cinema.name} · {session.room.name}
            </span>
          </button>
        ))}
      </div>
      {!isLoading && !error && !sessionsForDate.length && (
        <p>Não há sessões disponíveis nesta data.</p>
      )}
    </div>
  );
}
