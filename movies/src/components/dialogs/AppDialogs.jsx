import { getDialogConfig } from "../../utils/dialogConfig";
import { Dialog } from "../Dialog";
import { AuthDialog } from "./AuthDialog";
import { BookingFlowDialog } from "./BookingFlowDialog";
import { GroupPaymentDialog } from "./GroupPaymentDialog";
import { MovieDetailsDialog } from "./MovieDetailsDialog";
import { ReservationsDialog } from "./ReservationsDialog";
import { TicketValidationDialog } from "./TicketValidationDialog";

export function AppDialogs({
  dialogState,
  moviesByTitle,
  currentUser,
  authError,
  authLoading,
  pendingMovie,
  booking,
  bookingStep,
  orderConfirmation,
  onClose,
  onStartBooking,
  onSwitchAuthMode,
  onCompleteLogin,
  onLogout,
  onUpdateBooking,
  onBookingStepChange,
  onConfirmOrder,
  onRequestLogin,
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
          currentUser={currentUser}
          onSelectSessions={onStartBooking}
        />
      )}

      {dialogState?.type === "reservations" && (
        <ReservationsDialog currentUser={currentUser} />
      )}

      {dialogState?.type === "group" && (
        <GroupPaymentDialog
          key={dialogState.code || "group"}
          initialCode={dialogState.code}
          currentUser={currentUser}
          onRequestLogin={() => onRequestLogin(dialogState)}
        />
      )}

      {dialogState?.type === "validate" && (
        <TicketValidationDialog
          currentUser={currentUser}
          onRequestLogin={() => onRequestLogin(dialogState)}
        />
      )}

      {dialogState?.type === "auth" && (
        <AuthDialog
          mode={dialogState.mode}
          currentUser={currentUser}
          error={authError}
          isLoading={authLoading}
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
          movie={moviesByTitle[booking.movie]}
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
