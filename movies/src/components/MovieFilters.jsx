import { GENRE_OPTIONS } from "../data/cinemaData";
import { SearchIcon } from "./Icons";

export function MovieFilters({
  searchQuery,
  activeGenre,
  onSearchChange,
  onGenreChange,
}) {
  return (
    <>
      <div className="section-top">
        <div>
          <span className="section-kicker">Escolha sua próxima história</span>
          <h2 className="section-title" id="films-title">
            Filmes em cartaz
          </h2>
          <p className="section-description">
            Os filmes que estão fazendo todo mundo falar. Escolha o seu e
            aproveite.
          </p>
        </div>
        <div className="tools">
          <label className="search-box">
            <SearchIcon />
            <input
              id="movie-search"
              type="search"
              placeholder="Buscar filme..."
              aria-label="Buscar filme"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </label>
          <select
            className="filter-select"
            id="genre-select"
            aria-label="Filtrar por gênero"
            value={activeGenre}
            onChange={(event) => onGenreChange(event.target.value)}
          >
            {GENRE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filter-chips" aria-label="Filtrar por gênero">
        {GENRE_OPTIONS.map((option) => {
          const selected = activeGenre === option.value;
          return (
            <button
              key={option.value}
              className={`chip${selected ? " selected" : ""}`}
              type="button"
              aria-pressed={selected}
              onClick={() => onGenreChange(option.value)}
            >
              {option.chipLabel}
            </button>
          );
        })}
      </div>
    </>
  );
}
