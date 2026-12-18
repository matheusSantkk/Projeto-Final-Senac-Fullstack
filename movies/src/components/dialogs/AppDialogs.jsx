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
  onClose,
  onOpenAuth,
  onStartBooking,
  onSwitchAuthMode,
  onCompleteLogin,
  onLogout,
  onUpdateBooking,
  onBookingStepChange,
  onConfirmOrder,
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

      {dialogState?.type === "reservations" && (
        <ReservationsDialog
          currentUser={currentUser}
          onLogin={() => onOpenAuth("entrar")}
        />
      )}

      {dialogState?.type === "auth" && (
        <AuthDialog
          key={dialogState.mode}
          mode={dialogState.mode}
          currentUser={currentUser}
          hasPendingMovie={Boolean(pendingMovie)}
          sessionExpired={Boolean(dialogState.sessionExpired)}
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
          step={bookingStep}
          confirmation={orderConfirmation}
          onUpdateBooking={onUpdateBooking}
          onStepChange={onBookingStepChange}
          onConfirmOrder={onConfirmOrder}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
}
