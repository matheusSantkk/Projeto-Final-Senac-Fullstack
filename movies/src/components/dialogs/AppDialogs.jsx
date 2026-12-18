import { getDialogConfig } from "../../utils/dialogConfig";
import { Dialog } from "../Dialog";
import { AuthDialog } from "./AuthDialog";
import { BookingFlowDialog } from "./BookingFlowDialog";
import { MovieDetailsDialog } from "./MovieDetailsDialog";
import { ReservationsDialog } from "./ReservationsDialog";

export function AppDialogs({
  dialogState,
  moviesByTitle,
  currentUser,
  pendingMovie,
  booking,
  bookingStep,
  orderConfirmation,
  storageError,
  onClose,
  onStartBooking,
  onSwitchAuthMode,
  onCompleteLogin,
  onLogout,
  onUpdateBooking,
  onBookingStepChange,
  onConfirmOrder,
  onBookingStorageError,
}) {
  const { title, wide } = getDialogConfig(
    dialogState,
    booking,
    bookingStep,
    pendingMovie,
  );

  return (
    <Dialog
      isOpen={Boolean(dialogState)}
      title={title}
      wide={wide}
      onClose={onClose}
    >
      {dialogState?.type === "details" && (
        <MovieDetailsDialog
          movie={moviesByTitle[dialogState.movieTitle]}
          onSelectSessions={onStartBooking}
        />
      )}

      {dialogState?.type === "reservations" && <ReservationsDialog />}

      {dialogState?.type === "auth" && (
        <AuthDialog
          mode={dialogState.mode}
          currentUser={currentUser}
          hasPendingMovie={Boolean(pendingMovie)}
          loginSuccessName={dialogState.loginName}
          onSwitchMode={onSwitchAuthMode}
          onCompleteLogin={onCompleteLogin}
          onLogout={onLogout}
        />
      )}

      {dialogState?.type === "booking" && (
        <BookingFlowDialog
          booking={booking}
          currentUser={currentUser}
          movieRoom={moviesByTitle[booking.movie]?.room}
          step={bookingStep}
          confirmation={orderConfirmation}
          storageError={storageError}
          onUpdateBooking={onUpdateBooking}
          onStepChange={onBookingStepChange}
          onConfirmOrder={onConfirmOrder}
          onStorageError={onBookingStorageError}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
}
