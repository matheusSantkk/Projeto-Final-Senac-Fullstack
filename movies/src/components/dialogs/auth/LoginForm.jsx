export function LoginForm({
  hasPendingMovie,
  sessionExpired,
  error,
  isSubmitting,
  onSubmit,
  onSwitchToRegister,
}) {
  const intro = sessionExpired
    ? "Sua sessão expirou. Entre novamente para continuar."
    : hasPendingMovie
      ? "Faça login ou crie sua conta para consultar os horários e reservar seus assentos."
      : "Entre na sua conta para acessar suas reservas e continuar planejando sua próxima sessão.";

  return (
    <>
      <p>{intro}</p>
      <form className="auth-form" onSubmit={onSubmit}>
        <label className="form-field full">
          E-mail
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="voce@email.com"
            required
          />
        </label>
        <label className="form-field full">
          Senha
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Sua senha"
            required
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button
          className="button button-gold"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Entrando..." : "Entrar e continuar"}
        </button>
        <p className="auth-switch">
          Ainda não tem conta?{" "}
          <button type="button" onClick={onSwitchToRegister}>
            Cadastrar
          </button>
        </p>
      </form>
    </>
  );
}
