import { api, storeToken } from "./api";

export async function login({ email, password }) {
  const { data } = await api.post("/auth/login", { email, password });
  storeToken(data.access_token);
  return data.user;
}

export async function register({ name, email, password, confirmPassword }) {
  const { data } = await api.post("/auth/register", {
    name,
    email,
    password,
    confirm_password: confirmPassword,
  });
  storeToken(data.access_token);
  return data.user;
}

export async function fetchCurrentUser({ signal } = {}) {
  const { data } = await api.get("/me", { signal });
  return data.user;
}

export async function logout() {
  try {
    await api.post("/auth/logout");
  } finally {
    storeToken(null);
  }
}
