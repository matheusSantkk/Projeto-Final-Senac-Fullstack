import { useMemo } from "react";
import { SESSION_TIMES } from "../../data/cinemaData";
import { isSessionInPast, makeDateOptions } from "../../utils/booking";
import { BookingSteps } from "./BookingSteps";

export function SessionStep({ selectedDate, room, onSelectDate, onSelectTime }) {
  const dateOptions = useMemo(() => makeDateOptions(), []);

  return (
    <div className="booking-flow">
      <BookingSteps step={1} />
      <p className="booking-intro">
        Escolha o dia e o horário da sua sessão.{" "}
        <span>Programação ilustrativa</span>
      </p>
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
        {SESSION_TIMES.map((time) => {
          const hasStarted = isSessionInPast(selectedDate, time);
          return (
            <button
              key={time}
              className="session-time"
              type="button"
              disabled={hasStarted}
              aria-label={
                hasStarted ? `${time}, sessão já iniciada` : undefined
              }
              onClick={() => onSelectTime(time)}
            >
              {time}
              <span> · {room}</span>
            </button>
          );
        })}
      </div>
      <p className="demo-note">
        Sessões e disponibilidade são demonstrativas neste protótipo.
      </p>
    </div>
  );
}
