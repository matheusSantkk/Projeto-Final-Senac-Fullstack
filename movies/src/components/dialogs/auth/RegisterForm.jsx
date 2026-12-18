export function RegisterForm({
  error,
  isLoading,
  onSubmit,
  onSwitchToLogin,
}) {
  return (
    <>
      <p>
        Crie sua conta CineMax para continuar com a sessão escolhida e
        acompanhar suas reservas.
      </p>
      {error && <p role="alert">{error}</p>}
      <form className="auth-form" onSubmit={onSubmit}>
        <label className="form-field full">
          Nome completo
          <input
            name="name"
            autoComplete="name"
            placeholder="Nome e sobrenome"
            pattern="\s*\S+(\s+\S+)+\s*"
            title="Informe nome e sobrenome."
            required
          />
        </label>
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
            autoComplete="new-password"
            placeholder="Crie uma senha"
            minLength={6}
            required
          />
        </label>
        <label className="form-field full">
          Confirme sua senha
          <input
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            placeholder="Digite a senha novamente"
            minLength={6}
            required
          />
        </label>
        <button
          className="button button-gold"
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? "Criando conta..." : "Criar conta e continuar"}
        </button>
        <p className="auth-switch">
          Já tem conta?{" "}
          <button type="button" onClick={onSwitchToLogin}>
            Entrar
          </button>
        </p>
      </form>
    </>
  );
}
