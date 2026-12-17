import { AccountStatus } from "./auth/AccountStatus";
import { LoginForm } from "./auth/LoginForm";
import { RegisterForm } from "./auth/RegisterForm";

export function AuthDialog({
  mode,
  currentUser,
  hasPendingMovie,
  loginSuccessName,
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
    const name = String(formData.get("name") || email.split("@")[0]);
    onCompleteLogin({ name, email });
  };

  if (mode === "entrar") {
    return (
      <LoginForm
        hasPendingMovie={hasPendingMovie}
        onSubmit={handleSubmit}
        onSwitchToRegister={() => onSwitchMode("cadastrar")}
      />
    );
  }

  if (mode === "cadastrar") {
    return (
      <RegisterForm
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
      onSwitchToLogin={() => onSwitchMode("entrar")}
      onLogout={onLogout}
    />
  );
}
