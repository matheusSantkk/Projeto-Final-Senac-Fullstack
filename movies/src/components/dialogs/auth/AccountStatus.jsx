import { LoyaltyCard } from "./LoyaltyCard";

export function AccountStatus({
  mode,
  currentUser,
  loginSuccessName,
  error,
  onSwitchToLogin,
  onLogout,
}) {
  if (mode === "conta" && currentUser) {
    return (
      <>
        <p id="account-email">Você está conectado como {currentUser.email}.</p>
        <LoyaltyCard />
        {error && <p role="alert">{error}</p>}
        <button
          className="button button-outline"
          type="button"
          onClick={onLogout}
        >
          Sair da conta
        </button>
      </>
    );
  }

  if (mode === "logout-done") {
    return (
      <>
        {error && <p role="alert">{error}</p>}
        <p>
          Para consultar sessões e fazer uma reserva, entre novamente na sua
          conta.
        </p>
        <button
          className="button button-gold"
          type="button"
          onClick={onSwitchToLogin}
        >
          Entrar
        </button>
      </>
    );
  }

  if (mode === "login-success") {
    return (
      <p id="login-success">
        Olá, {loginSuccessName}. Sua conta está conectada. Agora você pode
        escolher sessões e reservar assentos.
      </p>
    );
  }

  return null;
}
