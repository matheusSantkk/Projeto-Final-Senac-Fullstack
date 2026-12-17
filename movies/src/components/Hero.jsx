import { ArrowRightIcon, StarIcon } from "./Icons";

export function Hero({
  movie,
  totalMovies = 4,
  onStartBooking,
  onOpenDetails,
}) {
  const title = movie?.title || "Duna: Parte Dois";
  const description =
    movie?.description ||
    "Paul Atreides une forças com Chani e os Fremen enquanto enfrenta escolhas decisivas pelo futuro de Arrakis.";
  const genre = movie?.genreLabel || "Ficção científica";
  const duration = movie?.duration || "2h 46min";
  const rating = movie?.rating || "14";
  const heroStyle = movie?.poster
    ? { "--hero-bg": `url("${movie.poster}")` }
    : undefined;

  const formattedTotal = String(totalMovies || 4).padStart(2, "0");

  return (
    <section
      className="hero"
      id="inicio"
      aria-labelledby="hero-title"
      style={heroStyle}
    >
      <div className="shell">
        <div className="hero-content">
          <span className="eyebrow">Uma estreia CineMax</span>
          <h1 id="hero-title">
            {title === "Duna: Parte Dois" ? (
              <>
                Duna:
                <br />
                Parte Dois
              </>
            ) : (
              title
            )}
          </h1>
          <p className="hero-copy">{description}</p>
          <div className="movie-facts" aria-label="Informações do filme">
            <span>{genre}</span>
            <span className="separator"></span>
            <span>{duration}</span>
            <span className="separator"></span>
            <span className="rating">{rating}</span>
            {rating !== "Livre" && <span>anos</span>}
          </div>
          <div className="hero-actions">
            <button
              className="button button-gold"
              type="button"
              disabled={!movie}
              onClick={() => onStartBooking(title)}
            >
              Ver sessões
              <ArrowRightIcon />
            </button>
            <button
              className="button button-quiet"
              type="button"
              disabled={!movie}
              onClick={() => onOpenDetails(title)}
            >
              Saiba mais
            </button>
          </div>
          <div className="hero-note">
            <StarIcon />
            <span>Uma experiência imersiva em salas selecionadas</span>
          </div>
        </div>
        <div className="hero-index">
          <span>01</span> &nbsp;—&nbsp; {formattedTotal}
        </div>
      </div>
    </section>
  );
}
