import { useCallback, useEffect, useState } from "react";
import { ACCESS_TOKEN_KEY, getApiErrorMessage } from "../services/api";
import {
  fetchCurrentUser,
  login,
  logout as logoutUser,
  register,
} from "../services/cinemaService";
import { createInitialBooking } from "../utils/booking";

export function useCinemaApp() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [pendingMovie, setPendingMovie] = useState("");
  const [dialogState, setDialogState] = useState(null);
  const [booking, setBooking] = useState(() => createInitialBooking());
  const [bookingStep, setBookingStep] = useState(1);
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  useEffect(() => {
    if (!sessionStorage.getItem(ACCESS_TOKEN_KEY)) return;
    let active = true;
    fetchCurrentUser()
      .then((user) => {
        if (active) setCurrentUser(user);
      })
      .catch(() => {
        sessionStorage.removeItem(ACCESS_TOKEN_KEY);
      });
    return () => {
      active = false;
    };
  }, []);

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
      setDialogState({ type: "booking" });
    },
    [currentUser],
  );

  const openAuth = useCallback((mode) => {
    setAuthError("");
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
    setAuthError("");
    setDialogState({ type: "auth", mode });
  }, []);

  const completeLogin = useCallback(
    async ({ name, email, password, confirm_password, mode }) => {
      setAuthLoading(true);
      setAuthError("");
      try {
        const result =
          mode === "cadastrar"
            ? await register({ name, email, password, confirm_password })
            : await login({ email, password });
        const user = result.user;
        setCurrentUser(user);
        const movie = pendingMovie;
        setPendingMovie("");
        if (movie) {
          startBooking(movie, user);
          return;
        }
        setDialogState({
          type: "auth",
          mode: "login-success",
          loginName: user.name,
        });
      } catch (error) {
        setAuthError(getApiErrorMessage(error));
      } finally {
        setAuthLoading(false);
      }
    },
    [pendingMovie, startBooking],
  );

  const logout = useCallback(async () => {
    setAuthError("");
    try {
      await logoutUser();
    } catch (error) {
      setAuthError(getApiErrorMessage(error));
    } finally {
      setCurrentUser(null);
      setDialogState({ type: "auth", mode: "logout-done" });
    }
  }, []);

  const confirmOrder = useCallback((confirmationData) => {
    setOrderConfirmation(confirmationData);
    setBookingStep("confirmation");
  }, []);

  return {
    currentUser,
    authError,
    authLoading,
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
