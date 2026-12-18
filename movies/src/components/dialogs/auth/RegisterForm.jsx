export function RegisterForm({ error, isSubmitting, onSubmit, onSwitchToLogin }) {
  return (
    <>
      <p>
        Crie sua conta CineMax para continuar com a sessão escolhida e
        acompanhar suas reservas.
      </p>
      <form className="auth-form" onSubmit={onSubmit}>
        <label className="form-field full">
          Nome completo
          <input
            name="name"
            autoComplete="name"
            placeholder="Nome e sobrenome"
            minLength={3}
            maxLength={120}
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
            maxLength={254}
            required
          />
        </label>
        <label className="form-field full">
          Senha
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Mínimo de 6 caracteres"
            minLength={6}
            required
          />
        </label>
        <label className="form-field full">
          Confirme a senha
          <input
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Repita a senha"
            minLength={6}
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
          {isSubmitting ? "Criando conta..." : "Criar conta e continuar"}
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
