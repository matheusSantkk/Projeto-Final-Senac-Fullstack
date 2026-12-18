import { useCallback, useMemo } from "react";
import { useApiData } from "../../hooks/useApiData";
import { fetchSessions } from "../../services/cinemaService";
import { formatDateLabel } from "../../utils/booking";
import { BookingSteps } from "./BookingSteps";

const MAX_DATES = 7;

export function SessionStep({
  movieId,
  selectedDate,
  selectedSessionId,
  onSelectDate,
  onSelectSession,
}) {
  const loadSessions = useCallback(
    (signal) => fetchSessions({ movieId, signal }),
    [movieId],
  );
  const { data, isLoading, error, reload } = useApiData(loadSessions);

  const sessions = useMemo(() => data || [], [data]);
  const dates = useMemo(
    () => [...new Set(sessions.map((session) => session.date))].slice(0, MAX_DATES),
    [sessions],
  );
  const activeDate = dates.includes(selectedDate) ? selectedDate : dates[0];

  const sessionsByCinema = useMemo(() => {
    const groups = new Map();
    sessions
      .filter((session) => session.date === activeDate)
      .forEach((session) => {
        const group = groups.get(session.cinema.id) || {
          cinema: session.cinema,
          sessions: [],
        };
        group.sessions.push(session);
        groups.set(session.cinema.id, group);
      });
    return [...groups.values()];
  }, [sessions, activeDate]);

  return (
    <div className="booking-flow">
      <BookingSteps step={1} />
      <p className="booking-intro">Escolha o dia, o cinema e o horário.</p>

      {isLoading ? (
        <p role="status">Carregando sessões...</p>
      ) : error ? (
        <div role="alert">
          <p className="form-error">{error}</p>
          <button className="button button-outline" type="button" onClick={reload}>
            Tentar novamente
          </button>
        </div>
      ) : dates.length === 0 ? (
        <p>Não há sessões disponíveis para este filme no momento.</p>
      ) : (
        <>
          <h3 className="booking-label">Escolha o dia</h3>
          <div className="date-options">
            {dates.map((date) => {
              const isSelected = activeDate === date;
              return (
                <button
                  key={date}
                  className={`date-option${isSelected ? " selected" : ""}`}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectDate(date)}
                >
                  {formatDateLabel(date)}
                </button>
              );
            })}
          </div>

          {sessionsByCinema.map(({ cinema, sessions: cinemaSessions }) => (
            <section className="cinema-sessions" key={cinema.id}>
              <h3 className="booking-label">
                {cinema.name} <span>· {cinema.address}</span>
              </h3>
              <div className="session-list">
                {cinemaSessions.map((session) => (
                  <button
                    key={session.id}
                    className={`session-time${session.id === selectedSessionId ? " selected" : ""}`}
                    type="button"
                    onClick={() => onSelectSession(session)}
                  >
                    {session.time}
                    <span> · {session.room.name}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
