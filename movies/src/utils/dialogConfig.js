const BOOKING_TITLES = {
  2: "Escolha seus ingressos",
  4: "Complete sua experiência",
  5: "Revise e pague",
  confirmation: "Tudo pronto",
};

const AUTH_TITLES = {
  conta: "Minha conta",
  "logout-done": "Você saiu da conta",
  "login-success": "Login demonstrativo concluído",
  cadastrar: "Seu lugar é aqui",
};

export function getDialogConfig(
  dialogState,
  booking,
  bookingStep,
  pendingMovie,
) {
  if (!dialogState) return { title: "", wide: false };

  switch (dialogState.type) {
    case "details":
      return { title: dialogState.movieTitle, wide: false };
    case "reservations":
      return { title: "Minhas reservas", wide: false };
    case "group":
      return { title: "Pagar minha parte do grupo", wide: false };
    case "validate":
      return { title: "Validar ingresso na entrada", wide: false };
    case "auth":
      if (dialogState.mode === "entrar") {
        return {
          title: pendingMovie
            ? "Entre para escolher sua sessão"
            : dialogState.next?.type === "group"
              ? "Entre para pagar sua parte"
              : "Boas-vindas de volta",
          wide: false,
        };
      }
      return { title: AUTH_TITLES[dialogState.mode] || "", wide: false };
    case "booking":
      if (bookingStep === 1) {
        return { title: `Sessões — ${booking.movie}`, wide: true };
      }
      if (bookingStep === 3) {
        return { title: `Escolha seus assentos — ${booking.movie}`, wide: true };
      }
      if (bookingStep === "error") {
        return { title: "Revise e pague", wide: true };
      }
      if (bookingStep === "confirmation") {
        return { title: "Tudo pronto", wide: false };
      }
      return { title: BOOKING_TITLES[bookingStep] || "", wide: true };
    default:
      return { title: "", wide: false };
  }
}
