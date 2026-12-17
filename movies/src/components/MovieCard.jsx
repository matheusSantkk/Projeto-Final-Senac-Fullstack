import { ArrowRightIcon } from "./Icons";

export function MovieCard({ movie, onOpenDetails }) {
  return (
    <article className="movie-card">
      <div className="poster">
        <img
          src={movie.poster}
          alt={movie.posterAlt || undefined}
          loading="lazy"
        />
        {movie.posterTag && (
          <span className="poster-tag">{movie.posterTag}</span>
        )}
        <span className="poster-label">{movie.posterLabel}</span>
      </div>
      <div className="movie-info">
        <div className="movie-heading">
          <div>
            <h3 className="movie-title">{movie.title}</h3>
            <div className="movie-genre">{movie.genreLabel}</div>
          </div>
        </div>
        <div className="movie-meta">
          <span>{movie.duration}</span>
          <span className="separator"></span>
          <span>{movie.metaCategory}</span>
          <span className="rating">{movie.rating}</span>
        </div>
        <button
          className="detail-button"
          type="button"
          onClick={() => onOpenDetails(movie.title)}
        >
          Ver detalhes
          <ArrowRightIcon />
        </button>
      </div>
    </article>
  );
}
