import { useCallback, useEffect, useState } from "react";
import {
  getStoredToken,
  setUnauthorizedHandler,
  storeToken,
} from "../services/api";
import {
  fetchCurrentUser,
  logout as logoutRequest,
} from "../services/authService";
import { createInitialBooking } from "../utils/booking";

export function useCinemaApp() {
  const [currentUser, setCurrentUser] = useState(null);
  const [pendingMovie, setPendingMovie] = useState(null);
  const [dialogState, setDialogState] = useState(null);
  const [booking, setBooking] = useState(() => createInitialBooking());
  const [bookingStep, setBookingStep] = useState(1);
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  // Restaura a sessão salva (token) ao abrir a página.
  useEffect(() => {
    if (!getStoredToken()) return undefined;
    const controller = new AbortController();
    fetchCurrentUser({ signal: controller.signal })
      .then((user) => setCurrentUser(user))
      .catch(() => {
        if (!controller.signal.aborted) storeToken(null);
      });
    return () => controller.abort();
  }, []);

  // Token expirado ou revogado: encerra a sessão local e pede novo login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setCurrentUser(null);
      setPendingMovie(null);
      setDialogState({ type: "auth", mode: "entrar", sessionExpired: true });
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const closeDialog = useCallback(() => {
    setDialogState(null);
    setPendingMovie(null);
  }, []);

  const startBooking = useCallback(
    (movie, userOverride = currentUser) => {
      if (!movie) return;
      if (!userOverride) {
        setPendingMovie(movie);
        setDialogState({ type: "auth", mode: "entrar" });
        return;
      }
      setBooking(createInitialBooking(movie));
      setBookingStep(1);
      setOrderConfirmation(null);
      setDialogState({ type: "booking" });
    },
    [currentUser],
  );

  const openAuth = useCallback((mode) => {
    setPendingMovie(null);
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
    (user) => {
      setCurrentUser(user);
      const movie = pendingMovie;
      setPendingMovie(null);
      if (movie) {
        startBooking(movie, user);
        return;
      }
      setDialogState({ type: "auth", mode: "login-success", loginName: user.name });
    },
    [pendingMovie, startBooking],
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // O token local já foi descartado; o servidor expira o restante.
    }
    setCurrentUser(null);
    setDialogState({ type: "auth", mode: "logout-done" });
  }, []);

  const confirmOrder = useCallback((order) => {
    setOrderConfirmation(order);
    setBookingStep("confirmation");
  }, []);

  return {
    currentUser,
    pendingMovie,
    dialogState,
    booking,
    bookingStep,
    orderConfirmation,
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
  };
}
