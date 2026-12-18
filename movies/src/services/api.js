import axios from "axios";

export const ACCESS_TOKEN_KEY = "cinemax-access-token";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 10000,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getApiErrorMessage(error) {
  return (
    error?.response?.data?.error?.message ||
    "Não foi possível concluir a solicitação. Tente novamente."
  );
}
