import { useState } from "react";
import { getApiErrorMessage } from "../../services/api";
import { login, register } from "../../services/authService";
import { AccountStatus } from "./auth/AccountStatus";
import { LoginForm } from "./auth/LoginForm";
import { RegisterForm } from "./auth/RegisterForm";

export function AuthDialog({
  mode,
  currentUser,
  hasPendingMovie,
  sessionExpired,
  loginSuccessName,
  onSwitchMode,
  onCompleteLogin,
  onLogout,
}) {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || isSubmitting) return;

    const formData = new FormData(form);
    const credentials = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      password: String(formData.get("password") || ""),
      confirmPassword: String(formData.get("confirmPassword") || ""),
    };

    if (mode === "cadastrar" && credentials.password !== credentials.confirmPassword) {
      setError("As senhas não conferem.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      const user =
        mode === "cadastrar"
          ? await register(credentials)
          : await login(credentials);
      onCompleteLogin(user);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      setIsSubmitting(false);
    }
  };

  if (mode === "entrar") {
    return (
      <LoginForm
        hasPendingMovie={hasPendingMovie}
        sessionExpired={sessionExpired}
        error={error}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        onSwitchToRegister={() => onSwitchMode("cadastrar")}
      />
    );
  }

  if (mode === "cadastrar") {
    return (
      <RegisterForm
        error={error}
        isSubmitting={isSubmitting}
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
