import { useEffect, useState } from "react";
import { getApiErrorMessage } from "../../services/api";
import { fetchReviews, submitReview } from "../../services/cinemaService";

function Stars({ rating }) {
  return (
    <span aria-label={`${rating} de 5 estrelas`}>
      {"★".repeat(rating)}
      {"☆".repeat(5 - rating)}
    </span>
  );
}

function ReviewForm({ myReview, onSubmit, isSaving, error }) {
  const [rating, setRating] = useState(myReview?.rating || 0);
  const [text, setText] = useState(myReview?.text || "");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!rating) return;
    onSubmit({ rating, text });
  };

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <fieldset className="star-picker">
        <legend>{myReview ? "Editar sua avaliação" : "Você assistiu? Avalie"}</legend>
        {[1, 2, 3, 4, 5].map((value) => (
          <label key={value} className={value <= rating ? "active" : ""}>
            <input
              type="radio"
              name="rating"
              value={value}
              checked={rating === value}
              required
              onChange={() => setRating(value)}
            />
            <span aria-hidden="true">★</span>
            <span className="sr-only">{value} estrela(s)</span>
          </label>
        ))}
      </fieldset>
      <label className="form-field">
        Comentário
        <textarea
          value={text}
          minLength={3}
          maxLength={500}
          rows={3}
          required
          placeholder="O que você achou do filme?"
          onChange={(event) => setText(event.target.value)}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="button button-outline" type="submit" disabled={isSaving || !rating}>
        {isSaving ? "Enviando..." : myReview ? "Atualizar avaliação" : "Publicar avaliação"}
      </button>
    </form>
  );
}

export function MovieDetailsDialog({ movie, currentUser, onSelectSessions }) {
  const [reviewState, setReviewState] = useState({ movieId: null, data: null });
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const movieId = movie?.id;

  useEffect(() => {
    if (!movieId) return;
    let active = true;
    fetchReviews(movieId)
      .then((data) => {
        if (active) setReviewState({ movieId, data });
      })
      .catch(() => {
        if (active) setReviewState({ movieId, data: null });
      });
    return () => {
      active = false;
    };
  }, [movieId, currentUser]);

  if (!movie) return null;

  const reviewData = reviewState.movieId === movie.id ? reviewState.data : null;
  const verified = reviewData?.reviews || [];
  const demoReviews = reviewData?.demo_reviews || movie.reviews;
  const viewer = reviewData?.viewer;

  const handleSubmitReview = async (review) => {
    setIsSaving(true);
    setFormError("");
    try {
      const data = await submitReview(movie.id, review);
      setReviewState({ movieId: movie.id, data });
    } catch (error) {
      setFormError(getApiErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="movie-detail">
      <p className="movie-detail-meta">
        {movie.detailGenre} <span>·</span> {movie.duration} <span>·</span>{" "}
        Classificação {movie.rating}
      </p>
      <p className="movie-description">{movie.description}</p>

      <div className="reviews-heading">
        <h3>Quem assistiu avaliou</h3>
        {reviewData?.average ? (
          <span>
            ★ {reviewData.average.toLocaleString("pt-BR")} · {reviewData.count}{" "}
            avaliação(ões) verificada(s)
          </span>
        ) : (
          <span>Só quem compra ingresso pode avaliar</span>
        )}
      </div>

      {verified.length > 0 ? (
        <div className="review-list">
          {verified.map((review) => (
            <article className="review" key={review.id}>
              <div className="review-heading">
                <strong>
                  {review.author}
                  <span className="verified-badge">✓ Ingresso verificado</span>
                </strong>
                <Stars rating={review.rating} />
              </div>
              <p>{review.text}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="extra-hint">
          Ainda não há avaliações verificadas para este filme.
        </p>
      )}

      {viewer?.can_review && (
        <ReviewForm
          key={viewer.my_review?.id || "new"}
          myReview={viewer.my_review}
          isSaving={isSaving}
          error={formError}
          onSubmit={handleSubmitReview}
        />
      )}
      {viewer && !viewer.can_review && (
        <p className="extra-hint">
          Compre um ingresso para este filme para poder deixar sua avaliação
          verificada.
        </p>
      )}

      <div className="reviews-heading">
        <h3>Comentários da crítica</h3>
        <span>Comentários demonstrativos</span>
      </div>
      <div className="review-list">
        {demoReviews.map((review) => (
          <article className="review" key={review.author}>
            <div className="review-heading">
              <strong>{review.author}</strong>
              <Stars rating={review.rating} />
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
