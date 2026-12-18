import axios from "axios";

const TOKEN_KEY = "cinemax-access-token";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 10000,
  headers: {
    Accept: "application/json",
  },
});

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function storeToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Sem localStorage o login continua válido apenas nesta página.
  }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const hadToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && hadToken) {
      storeToken(null);
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  },
);

export function getApiErrorCode(error) {
  return error?.response?.data?.error?.code || "";
}

export function getApiErrorMessage(
  error,
  fallback = "Algo deu errado. Tente novamente.",
) {
  const message = error?.response?.data?.error?.message;
  if (message) return message;
  if (error?.code === "ECONNABORTED" || !error?.response) {
    return "Não foi possível conectar ao servidor. Verifique se a API está em execução.";
  }
  return fallback;
}
