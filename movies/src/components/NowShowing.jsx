import { useMemo, useState } from "react";
import { MovieCard } from "./MovieCard";
import { MovieFilters } from "./MovieFilters";

export function NowShowing({
  movies,
  isLoading,
  error,
  onRetry,
  onOpenDetails,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeGenre, setActiveGenre] = useState("all");

  const filteredMovies = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("pt-BR");
    return movies.filter((movie) => {
      const matchesName = movie.title
        .toLocaleLowerCase("pt-BR")
        .includes(query);
      const matchesGenre =
        activeGenre === "all" ||
        movie.filterGenre === activeGenre ||
        movie.metaCategory === activeGenre;
      return matchesName && matchesGenre;
    });
  }, [movies, searchQuery, activeGenre]);

  return (
    <section
      className="now-showing shell"
      id="filmes"
      aria-labelledby="films-title"
    >
      <MovieFilters
        searchQuery={searchQuery}
        activeGenre={activeGenre}
        onSearchChange={setSearchQuery}
        onGenreChange={setActiveGenre}
      />

      {isLoading ? (
        <div className="empty-state" role="status">
          Carregando filmes em cartaz...
        </div>
      ) : error ? (
        <div className="empty-state" role="alert">
          <p>{error}</p>
          <button
            className="button button-outline"
            type="button"
            onClick={onRetry}
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          <div className="movie-grid" id="movie-grid">
            {filteredMovies.map((movie) => (
              <MovieCard
                key={movie.id || movie.title}
                movie={movie}
                onOpenDetails={onOpenDetails}
              />
            ))}
          </div>

          {filteredMovies.length === 0 && (
            <div className="empty-state" id="empty-state" role="status">
              Não encontramos filmes com esse nome ou gênero. Tente outra busca.
            </div>
          )}
        </>
      )}
    </section>
  );
}
