export function MovieDetailsDialog({ movie, onSelectSessions }) {
  if (!movie) return null;

  return (
    <div className="movie-detail">
      <p className="movie-detail-meta">
        {movie.detailGenre} <span>·</span> {movie.duration} <span>·</span>{" "}
        Classificação {movie.rating}
      </p>
      <p className="movie-description">{movie.description}</p>
      <div className="reviews-heading">
        <h3>O que o público achou</h3>
        <span>Comentários demonstrativos</span>
      </div>
      <div className="review-list">
        {movie.reviews.map((review) => (
          <article className="review" key={review.author}>
            <div className="review-heading">
              <strong>{review.author}</strong>
              <span aria-label={`${review.rating} de 5 estrelas`}>
                {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </span>
            </div>
            <p>{review.text}</p>
          </article>
        ))}
      </div>
      <button
        className="button button-gold detail-booking"
        type="button"
        onClick={() => onSelectSessions(movie.title)}
      >
        Escolher sessão
      </button>
    </div>
  );
}
