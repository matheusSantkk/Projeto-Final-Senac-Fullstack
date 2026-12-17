export function AccountStatus({
  mode,
  currentUser,
  loginSuccessName,
  onSwitchToLogin,
  onLogout,
}) {
  if (mode === "conta" && currentUser) {
    return (
      <>
        <p id="account-email">Você está conectado como {currentUser.email}.</p>
        <p className="demo-note">
          Sessão demonstrativa ativa somente nesta página.
        </p>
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
        Olá, {loginSuccessName}. Sua sessão está ativa nesta página. Agora você
        pode escolher sessões e reservar assentos.
      </p>
    );
  }

  return null;
}
