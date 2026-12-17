import { api } from "./api";

const MOVIES_ENDPOINT = import.meta.env.VITE_MOVIES_ENDPOINT || "/movies.json";

export async function fetchMovies({ signal } = {}) {
  const { data } = await api.get(MOVIES_ENDPOINT, { signal });
  if (!Array.isArray(data)) {
    throw new Error("Formato inválido retornado pela API de filmes.");
  }
  return data;
}
