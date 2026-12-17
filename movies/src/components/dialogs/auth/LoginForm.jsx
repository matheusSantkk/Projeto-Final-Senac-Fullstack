export function LoginForm({ hasPendingMovie, onSubmit, onSwitchToRegister }) {
  return (
    <>
      <p>
        {hasPendingMovie
          ? "Faça login ou crie sua conta para consultar os horários e reservar seus assentos."
          : "Entre na sua conta para acessar suas reservas e continuar planejando sua próxima sessão."}
      </p>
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
        <button className="button button-gold" type="submit">
          Entrar e continuar
        </button>
        {hasPendingMovie && (
          <p className="auth-switch">
            Ainda não tem conta?{" "}
            <button type="button" onClick={onSwitchToRegister}>
              Cadastrar
            </button>
          </p>
        )}
        <p className="demo-note">
          Login demonstrativo: não há autenticação de servidor nem envio de
          dados.
        </p>
      </form>
    </>
  );
}
