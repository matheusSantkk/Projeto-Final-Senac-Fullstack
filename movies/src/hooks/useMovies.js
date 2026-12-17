import axios from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchMovies } from "../services/moviesService";

export function useMovies() {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setIsLoading(true);
      setError("");
      try {
        const list = await fetchMovies({ signal: controller.signal });
        setMovies(list);
      } catch (err) {
        if (axios.isCancel(err) || err?.name === "CanceledError") return;
        setError(
          "Não foi possível carregar os filmes em cartaz. Tente novamente.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [reloadToken]);

  const moviesByTitle = useMemo(
    () => Object.fromEntries(movies.map((movie) => [movie.title, movie])),
    [movies],
  );

  const featuredMovie = useMemo(
    () => movies.find((movie) => movie.featured) || movies[0] || null,
    [movies],
  );

  const reloadMovies = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  return {
    movies,
    moviesByTitle,
    featuredMovie,
    isLoading,
    error,
    reloadMovies,
  };
}
