import { SNACKS } from "../../data/cinemaData";
import {
  getReservedSeats,
  getTicketCount,
  saveReservation,
} from "../../utils/booking";
import { BookingErrorStep } from "../booking/BookingErrorStep";
import { ConfirmationStep } from "../booking/ConfirmationStep";
import { PaymentStep } from "../booking/PaymentStep";
import { SeatStep } from "../booking/SeatStep";
import { SessionStep } from "../booking/SessionStep";
import { SnackStep } from "../booking/SnackStep";
import { TicketStep } from "../booking/TicketStep";

export function BookingFlowDialog({
  booking,
  currentUser,
  movieRoom,
  step,
  confirmation,
  storageError,
  onUpdateBooking,
  onStepChange,
  onConfirmOrder,
  onStorageError,
  onClose,
}) {
  const room = movieRoom || "Sala CineMax";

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

  const handleContinueToSeats = () => {
    try {
      getReservedSeats(booking.movie, booking.date, booking.time);
      onStepChange(3);
    } catch {
      onStorageError(
        "Não foi possível carregar os assentos salvos. Verifique o armazenamento do navegador e tente novamente.",
        false,
      );
    }
  };

  const handleSubmitOrder = ({ customerName, customerEmail, grandTotal }) => {
    const reservation = {
      movie: booking.movie,
      date: booking.date,
      time: booking.time,
      seats: [...booking.seats],
      snacks: { ...booking.snacks },
      tickets: { ...booking.tickets },
      total: grandTotal,
      reference: `CM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    };

    try {
      saveReservation(reservation);
    } catch (error) {
      const reason =
        error instanceof Error && error.name === "QuotaExceededError"
          ? "O armazenamento está cheio."
          : "Tente novamente.";
      onStorageError(
        `Não foi possível salvar esta reserva neste navegador. ${reason}`,
        true,
      );
      return;
    }

    const purchasedSnacks =
      SNACKS.filter((snack) => booking.snacks[snack.id] > 0)
        .map((snack) => `${booking.snacks[snack.id]} × ${snack.name}`)
        .join(", ") || "Nenhum";

    const purchasedTickets = [
      booking.tickets.full ? `${booking.tickets.full} inteira(s)` : "",
      booking.tickets.half ? `${booking.tickets.half} meia(s)` : "",
    ]
      .filter(Boolean)
      .join(" e ");

    onConfirmOrder({
      reservation,
      email: customerEmail,
      name: customerName,
      purchasedSnacks,
      purchasedTickets,
    });
  };

  if (step === "error") {
    return (
      <BookingErrorStep
        message={storageError}
        canRetryPayment={confirmation === null}
        onRetryPayment={() => onStepChange(5)}
      />
    );
  }

  if (step === "confirmation" && confirmation) {
    return <ConfirmationStep confirmation={confirmation} onClose={onClose} />;
  }

  switch (step) {
    case 1:
      return (
        <SessionStep
          selectedDate={booking.date}
          room={room}
          onSelectDate={(date) =>
            onUpdateBooking((prev) =>
              prev.date === date ? prev : { ...prev, date, seats: [] },
            )
          }
          onSelectTime={(time) => {
            onUpdateBooking((prev) =>
              prev.time === time ? prev : { ...prev, time, seats: [] },
            );
            onStepChange(2);
          }}
        />
      );
    case 2:
      return (
        <TicketStep
          booking={booking}
          onChangeQuantity={handleTicketChange}
          onBack={() => onStepChange(1)}
          onContinue={handleContinueToSeats}
        />
      );
    case 3:
      return (
        <SeatStep
          booking={booking}
          room={room}
          onToggleSeat={handleToggleSeat}
          onBack={() => onStepChange(2)}
          onContinue={() => onStepChange(4)}
        />
      );
    case 4:
      return (
        <SnackStep
          booking={booking}
          onChangeQuantity={handleSnackChange}
          onBack={() => onStepChange(3)}
          onContinue={() => onStepChange(5)}
        />
      );
    case 5:
      return (
        <PaymentStep
          booking={booking}
          currentUser={currentUser}
          room={room}
          onSelectPayment={(payment) =>
            onUpdateBooking((prev) => ({ ...prev, payment }))
          }
          onBack={() => onStepChange(4)}
          onSubmitOrder={handleSubmitOrder}
        />
      );
    default:
      return null;
  }
}
