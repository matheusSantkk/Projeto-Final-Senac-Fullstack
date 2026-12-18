import { AccountStatus } from "./auth/AccountStatus";
import { LoginForm } from "./auth/LoginForm";
import { RegisterForm } from "./auth/RegisterForm";

export function AuthDialog({
  mode,
  currentUser,
  hasPendingMovie,
  loginSuccessName,
  error,
  isLoading,
  onSwitchMode,
  onCompleteLogin,
  onLogout,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const email = String(formData.get("email"));
    const name = String(formData.get("name") || "");
    const password = String(formData.get("password") || "");
    const confirm_password = String(formData.get("confirm_password") || "");
    onCompleteLogin({ name, email, password, confirm_password, mode });
  };

  if (mode === "entrar") {
    return (
      <LoginForm
        hasPendingMovie={hasPendingMovie}
        error={error}
        isLoading={isLoading}
        onSubmit={handleSubmit}
        onSwitchToRegister={() => onSwitchMode("cadastrar")}
      />
    );
  }

  if (mode === "cadastrar") {
    return (
      <RegisterForm
        error={error}
        isLoading={isLoading}
        onSubmit={handleSubmit}
        onSwitchToLogin={() => onSwitchMode("entrar")}
      />
    );
  }

  return (
    <AccountStatus
      mode={mode}
      currentUser={currentUser}
      loginSuccessName={loginSuccessName}
      error={error}
      onSwitchToLogin={() => onSwitchMode("entrar")}
      onLogout={onLogout}
    />
  );
}
