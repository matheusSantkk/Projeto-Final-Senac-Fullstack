import { useCallback, useState } from "react";
import { createInitialBooking } from "../utils/booking";

export function useCinemaApp() {
  const [currentUser, setCurrentUser] = useState(null);
  const [pendingMovie, setPendingMovie] = useState("");
  const [dialogState, setDialogState] = useState(null);
  const [booking, setBooking] = useState(() => createInitialBooking());
  const [bookingStep, setBookingStep] = useState(1);
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const [storageError, setStorageError] = useState("");

  const closeDialog = useCallback(() => {
    setDialogState(null);
    setPendingMovie("");
  }, []);

  const startBooking = useCallback(
    (movieTitle, userOverride = currentUser) => {
      if (!userOverride) {
        setPendingMovie(movieTitle);
        setDialogState({ type: "auth", mode: "entrar" });
        return;
      }
      setBooking(createInitialBooking(movieTitle));
      setBookingStep(1);
      setOrderConfirmation(null);
      setStorageError("");
      setDialogState({ type: "booking" });
    },
    [currentUser],
  );

  const openAuth = useCallback((mode) => {
    setPendingMovie("");
    setDialogState({ type: "auth", mode });
  }, []);

  const openAccount = useCallback(() => {
    setDialogState({ type: "auth", mode: "conta" });
  }, []);

  const openReservations = useCallback(() => {
    setDialogState({ type: "reservations" });
  }, []);

  const openMovieDetails = useCallback((movieTitle) => {
    setDialogState({ type: "details", movieTitle });
  }, []);

  const switchAuthMode = useCallback((mode) => {
    setDialogState({ type: "auth", mode });
  }, []);

  const completeLogin = useCallback(
    ({ name, email }) => {
      const user = { name, email };
      setCurrentUser(user);
      const movie = pendingMovie;
      setPendingMovie("");
      if (movie) {
        startBooking(movie, user);
        return;
      }
      setDialogState({ type: "auth", mode: "login-success", loginName: name });
    },
    [pendingMovie, startBooking],
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    setDialogState({ type: "auth", mode: "logout-done" });
  }, []);

  const confirmOrder = useCallback((confirmationData) => {
    setOrderConfirmation(confirmationData);
    setBookingStep("confirmation");
  }, []);

  const handleBookingStorageError = useCallback(
    (message, keepBackToPayment) => {
      setStorageError(message);
      setOrderConfirmation(keepBackToPayment ? null : undefined);
      setBookingStep("error");
    },
    [],
  );

  return {
    currentUser,
    pendingMovie,
    dialogState,
    booking,
    bookingStep,
    orderConfirmation,
    storageError,
    setBooking,
    setBookingStep,
    closeDialog,
    startBooking,
    openAuth,
    openAccount,
    openReservations,
    openMovieDetails,
    switchAuthMode,
    completeLogin,
    logout,
    confirmOrder,
    handleBookingStorageError,
  };
}
