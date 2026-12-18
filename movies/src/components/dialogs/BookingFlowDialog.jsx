import { useEffect, useState } from "react";
import {
  createOrder,
  fetchSeats,
  fetchSessions,
  fetchSnacks,
} from "../../services/cinemaService";
import { getApiErrorMessage } from "../../services/api";
import { getTicketCount } from "../../utils/booking";
import { ConfirmationStep } from "../booking/ConfirmationStep";
import { PaymentStep } from "../booking/PaymentStep";
import { SeatStep } from "../booking/SeatStep";
import { SessionStep } from "../booking/SessionStep";
import { SnackStep } from "../booking/SnackStep";
import { TicketStep } from "../booking/TicketStep";

export function BookingFlowDialog({
  booking,
  movie,
  step,
  confirmation,
  onUpdateBooking,
  onStepChange,
  onConfirmOrder,
  onClose,
}) {
  const [catalog, setCatalog] = useState({
    movieId: null,
    sessions: [],
    snacks: [],
    error: "",
  });
  const [seatState, setSeatState] = useState({
    sessionId: null,
    data: null,
    error: "",
  });
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!movie?.id) return;
    let active = true;
    Promise.all([fetchSessions(movie.id), fetchSnacks()])
      .then(([availableSessions, availableSnacks]) => {
        if (!active) return;
        setCatalog({
          movieId: movie.id,
          sessions: availableSessions,
          snacks: availableSnacks,
          error: "",
        });
        onUpdateBooking((previous) => {
          const previousSession = availableSessions.find(
            (session) => session.id === previous.sessionId,
          );
          return {
            ...previous,
            date:
              previousSession?.date ||
              availableSessions[0]?.date ||
              previous.date,
            sessionId: previousSession?.id || null,
            time: previousSession?.time || "",
            seats: previousSession ? previous.seats : [],
            snacks: Object.fromEntries(
              availableSnacks.map((snack) => [
                snack.id,
                previous.snacks[snack.id] || 0,
              ]),
            ),
          };
        });
      })
      .catch((error) => {
        if (active) {
          setCatalog({
            movieId: movie.id,
            sessions: [],
            snacks: [],
            error: getApiErrorMessage(error),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [movie?.id, onUpdateBooking]);

  useEffect(() => {
    if (step !== 3 || !booking.sessionId) return;
    let active = true;
    fetchSeats(booking.sessionId)
      .then((result) => {
        if (active) {
          setSeatState({
            sessionId: booking.sessionId,
            data: result,
            error: "",
          });
        }
      })
      .catch((error) => {
        if (active) {
          setSeatState({
            sessionId: booking.sessionId,
            data: null,
            error: getApiErrorMessage(error),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [booking.sessionId, step]);

  const catalogMatchesMovie = catalog.movieId === movie?.id;
  const sessions = catalogMatchesMovie ? catalog.sessions : [];
  const snacks = catalogMatchesMovie ? catalog.snacks : [];
  const catalogLoading = Boolean(movie?.id) && !catalogMatchesMovie;
  const catalogError = catalogMatchesMovie ? catalog.error : "";
  const seatMap =
    seatState.sessionId === booking.sessionId ? seatState.data : null;
  const seatError =
    seatState.sessionId === booking.sessionId ? seatState.error : "";
  const seatLoading =
    step === 3 && Boolean(booking.sessionId) && !seatMap && !seatError;

  const selectedSession = sessions.find(
    (session) => session.id === booking.sessionId,
  );
  const room = selectedSession?.room.name || "Sala CineMax";

  const handleTicketChange = (type, change) => {
    onUpdateBooking((previous) => {
      const nextValue = Math.max(
        0,
        Math.min(8, previous.tickets[type] + change),
      );
      const nextTickets = { ...previous.tickets, [type]: nextValue };
      if (getTicketCount(nextTickets) > 8) return previous;
      return { ...previous, tickets: nextTickets, seats: [] };
    });
  };

  const handleToggleSeat = (seat) => {
    const ticketCount = getTicketCount(booking.tickets);
    onUpdateBooking((previous) => {
      const alreadySelected = previous.seats.includes(seat);
      const nextSeats = alreadySelected
        ? previous.seats.filter((item) => item !== seat)
        : previous.seats.length < ticketCount
          ? [...previous.seats, seat]
          : previous.seats;
      return { ...previous, seats: nextSeats };
    });
  };

  const handleSnackChange = (productId, change) => {
    onUpdateBooking((previous) => ({
      ...previous,
      snacks: {
        ...previous.snacks,
        [productId]: Math.max(
          0,
          Math.min(10, (previous.snacks[productId] || 0) + change),
        ),
      },
    }));
  };

  const handleSubmitOrder = async ({ customerName, customerEmail }) => {
    setSubmitError("");
    setIsSubmitting(true);
    try {
      const result = await createOrder({
        session_id: booking.sessionId,
        tickets: booking.tickets,
        seats: booking.seats,
        snacks: booking.snacks,
        payment_method: booking.payment,
      });
      const purchasedSnacks =
        result.snacks
          .map((snack) => `${snack.quantity} × ${snack.name}`)
          .join(", ") || "Nenhum";
      const purchasedTickets = [
        booking.tickets.full
          ? `${booking.tickets.full} inteira(s)`
          : "",
        booking.tickets.half ? `${booking.tickets.half} meia(s)` : "",
      ]
        .filter(Boolean)
        .join(" e ");
      onConfirmOrder({
        reservation: {
          movie: result.movie.title,
          date: result.session.date,
          time: result.session.time,
          seats: result.tickets.map((ticket) => ticket.seat),
          total: result.totals.total,
          reference: result.order.reference,
        },
        email: customerEmail,
        name: customerName,
        purchasedSnacks,
        purchasedTickets,
      });
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === "confirmation" && confirmation) {
    return <ConfirmationStep confirmation={confirmation} onClose={onClose} />;
  }

  switch (step) {
    case 1:
      return (
        <SessionStep
          sessions={sessions}
          selectedDate={booking.date}
          isLoading={catalogLoading}
          error={catalogError}
          onSelectDate={(date) =>
            onUpdateBooking((previous) => ({
              ...previous,
              date,
              sessionId: null,
              time: "",
              seats: [],
            }))
          }
          onSelectSession={(session) => {
            onUpdateBooking((previous) => ({
              ...previous,
              date: session.date,
              time: session.time,
              sessionId: session.id,
              seats: [],
            }));
            onStepChange(2);
          }}
        />
      );
    case 2:
      return selectedSession ? (
        <TicketStep
          booking={booking}
          session={selectedSession}
          onChangeQuantity={handleTicketChange}
          onBack={() => onStepChange(1)}
          onContinue={() => onStepChange(3)}
        />
      ) : (
        <p role="alert">Selecione uma sessão para continuar.</p>
      );
    case 3:
      return selectedSession ? (
        <SeatStep
          booking={booking}
          session={selectedSession}
          seatMap={seatMap}
          isLoading={seatLoading}
          error={seatError}
          onToggleSeat={handleToggleSeat}
          onBack={() => onStepChange(2)}
          onContinue={() => onStepChange(4)}
        />
      ) : (
        <p role="alert">Selecione uma sessão para continuar.</p>
      );
    case 4:
      return (
        <SnackStep
          booking={booking}
          snacks={snacks}
          onChangeQuantity={handleSnackChange}
          onBack={() => onStepChange(3)}
          onContinue={() => onStepChange(5)}
        />
      );
    case 5:
      return selectedSession ? (
        <PaymentStep
          booking={booking}
          session={selectedSession}
          snacks={snacks}
          room={room}
          error={submitError}
          isSubmitting={isSubmitting}
          onSelectPayment={(payment) =>
            onUpdateBooking((previous) => ({ ...previous, payment }))
          }
          onBack={() => onStepChange(4)}
          onSubmitOrder={handleSubmitOrder}
        />
      ) : (
        <p role="alert">Selecione uma sessão para continuar.</p>
      );
    default:
      return null;
  }
}
