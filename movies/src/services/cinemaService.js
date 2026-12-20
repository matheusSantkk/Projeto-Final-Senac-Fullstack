import { api, ACCESS_TOKEN_KEY } from "./api";

export async function login(credentials) {
  const { data } = await api.post("/auth/login", credentials);
  sessionStorage.setItem(ACCESS_TOKEN_KEY, data.access_token);
  return data;
}

export async function register(credentials) {
  const { data } = await api.post("/auth/register", credentials);
  sessionStorage.setItem(ACCESS_TOKEN_KEY, data.access_token);
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get("/me");
  return data.user;
}

export async function logout() {
  try {
    await api.post("/auth/logout");
  } finally {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  }
}

export async function fetchSessions(movieId) {
  const { data } = await api.get("/sessions", {
    params: { movie_id: movieId },
  });
  return data;
}

export async function fetchSnacks() {
  const { data } = await api.get("/snacks");
  return data;
}

export async function fetchSeats(sessionId) {
  const { data } = await api.get(`/sessions/${sessionId}/seats`);
  return data;
}

export async function createOrder(order) {
  const { data } = await api.post("/orders", order);
  return data;
}

export async function fetchOrders() {
  const { data } = await api.get("/me/orders");
  return data;
}

export async function fetchLoyalty() {
  const { data } = await api.get("/me/fidelidade");
  return data;
}

export async function fetchGroup(code) {
  const { data } = await api.get(`/grupos/${encodeURIComponent(code)}`);
  return data;
}

export async function payGroupShare(code, paymentMethod) {
  const { data } = await api.post(`/grupos/${encodeURIComponent(code)}/pagar`, {
    payment_method: paymentMethod,
  });
  return data;
}

export async function validateTicket(code) {
  const { data } = await api.post("/ingressos/validar", { code });
  return data;
}

export async function fetchReviews(movieId) {
  const { data } = await api.get(
    `/filmes/${encodeURIComponent(movieId)}/avaliacoes`,
  );
  return data;
}

export async function submitReview(movieId, review) {
  const { data } = await api.post(
    `/filmes/${encodeURIComponent(movieId)}/avaliacoes`,
    review,
  );
  return data;
}
