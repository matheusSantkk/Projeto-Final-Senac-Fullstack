import { api } from "./api";

export async function fetchSessions({ movieId, signal }) {
  const { data } = await api.get("/sessions", {
    params: { movie_id: movieId },
    signal,
  });
  return data;
}

export async function fetchSeatMap(sessionId, { signal } = {}) {
  const { data } = await api.get(`/sessions/${sessionId}/seats`, { signal });
  return data;
}

export async function fetchSnacks({ signal } = {}) {
  const { data } = await api.get("/snacks", { signal });
  return data;
}

export async function createOrder(payload) {
  const { data } = await api.post("/orders", payload);
  return data;
}

export async function fetchMyOrders({ signal } = {}) {
  const { data } = await api.get("/me/orders", { signal });
  return data;
}
