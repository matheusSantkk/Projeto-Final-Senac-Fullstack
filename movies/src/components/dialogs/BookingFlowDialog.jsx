import { useCallback, useState } from "react";
import { useApiData } from "../../hooks/useApiData";
import { getApiErrorCode, getApiErrorMessage } from "../../services/api";
import { createOrder, fetchSnacks } from "../../services/cinemaService";
import { buildOrderPayload, getTicketCount } from "../../utils/booking";
import { ConfirmationStep } from "../booking/ConfirmationStep";
import { PaymentStep } from "../booking/PaymentStep";
import { SeatStep } from "../booking/SeatStep";
import { SessionStep } from "../booking/SessionStep";
import { SnackStep } from "../booking/SnackStep";
import { TicketStep } from "../booking/TicketStep";

const RECOVERY_BY_ERROR = {
  seat_unavailable: { step: 3, label: "Escolher outros assentos", clearSeats: true },
  session_started: { step: 1, label: "Escolher outra sessão", clearSeats: true },
  session_not_found: { step: 1, label: "Escolher outra sessão", clearSeats: true },
};

export function BookingFlowDialog({
  booking,
  currentUser,
  step,
  confirmation,
  onUpdateBooking,
  onStepChange,
  onConfirmOrder,
  onClose,
}) {
  const loadSnacks = useCallback((signal) => fetchSnacks({ signal }), []);
  const snacksRequest = useApiData(loadSnacks);
  const snacks = snacksRequest.data || [];

  const [orderError, setOrderError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTicketChange = (type, change) => {
    onUpdateBooking((prev) => {
      const nextValue = Math.max(0, Math.min(8, prev.tickets[type] + change));
      const nextTickets = { ...prev.tickets, [type]: nextValue };
      if (getTicketCount(nextTickets) > 8) return prev;
      return { ...prev, tickets: nextTickets, seats: [] };
    });
  };

  const handleToggleSeat = (seat) => {
    const ticketCount = getTicketCount(booking.tickets);
    onUpdateBooking((prev) => {
      const alreadySelected = prev.seats.includes(seat);
      const nextSeats = alreadySelected
        ? prev.seats.filter((item) => item !== seat)
        : prev.seats.length < ticketCount
          ? [...prev.seats, seat]
          : prev.seats;
      return { ...prev, seats: nextSeats };
    });
  };

  const handleSnackChange = (productId, change) => {
    onUpdateBooking((prev) => ({
      ...prev,
      snacks: {
        ...prev.snacks,
        [productId]: Math.max(
          0,
          Math.min(10, (prev.snacks[productId] || 0) + change),
        ),
      },
    }));
  };

  const goToStep = (nextStep) => {
    setOrderError(null);
    onStepChange(nextStep);
  };

  const handleSubmitOrder = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setOrderError(null);
    try {
      const order = await createOrder(buildOrderPayload(booking));
      onConfirmOrder(order);
    } catch (error) {
      if (error?.response?.status === 401) return; // O app reabre o login.
      setOrderError({
        message: getApiErrorMessage(
          error,
          "Não foi possível concluir o pedido. Tente novamente.",
        ),
        recovery: RECOVERY_BY_ERROR[getApiErrorCode(error)] || null,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecover = (recovery) => {
    if (recovery.clearSeats) {
      onUpdateBooking((prev) => ({
        ...prev,
        seats: [],
        ...(recovery.step === 1 ? { session: null } : {}),
      }));
    }
    goToStep(recovery.step);
  };

  if (step === "confirmation" && confirmation) {
    return <ConfirmationStep order={confirmation} onClose={onClose} />;
  }

  switch (step) {
    case 1:
      return (
        <SessionStep
          movieId={booking.movieId}
          selectedDate={booking.date}
          selectedSessionId={booking.session?.id}
          onSelectDate={(date) =>
            onUpdateBooking((prev) => ({ ...prev, date }))
          }
          onSelectSession={(session) => {
            onUpdateBooking((prev) =>
              prev.session?.id === session.id
                ? prev
                : { ...prev, date: session.date, session, seats: [] },
            );
            goToStep(2);
          }}
        />
      );
    case 2:
      return (
        <TicketStep
          booking={booking}
          onChangeQuantity={handleTicketChange}
          onBack={() => goToStep(1)}
          onContinue={() => goToStep(3)}
        />
      );
    case 3:
      return (
        <SeatStep
          booking={booking}
          onToggleSeat={handleToggleSeat}
          onBack={() => goToStep(2)}
          onContinue={() => goToStep(4)}
        />
      );
    case 4:
      return (
        <SnackStep
          booking={booking}
          snacks={snacks}
          isLoading={snacksRequest.isLoading}
          error={snacksRequest.error}
          onRetry={snacksRequest.reload}
          onChangeQuantity={handleSnackChange}
          onBack={() => goToStep(3)}
          onContinue={() => goToStep(5)}
        />
      );
    case 5:
      return (
        <PaymentStep
          booking={booking}
          snacks={snacks}
          currentUser={currentUser}
          isSubmitting={isSubmitting}
          error={orderError}
          onRecover={handleRecover}
          onSelectPayment={(payment) =>
            onUpdateBooking((prev) => ({ ...prev, payment }))
          }
          onBack={() => goToStep(4)}
          onSubmitOrder={handleSubmitOrder}
        />
      );
    default:
      return null;
  }
}
