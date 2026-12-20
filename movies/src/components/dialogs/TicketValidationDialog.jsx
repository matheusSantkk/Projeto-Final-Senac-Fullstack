import { useState } from "react";
import { getApiErrorMessage } from "../../services/api";
import { validateTicket } from "../../services/cinemaService";
import { formatDateBr } from "../../utils/booking";

export function TicketValidationDialog({ currentUser, onRequestLogin }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!currentUser) {
    return (
      <>
        <p>Entre com uma conta da equipe para validar ingressos.</p>
        <button className="button button-gold" type="button" onClick={onRequestLogin}>
          Entrar
        </button>
      </>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setResult(null);
    setIsLoading(true);
    try {
      setResult(await validateTicket(code));
      setCode("");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <p>
        Simulação da portaria: digite o código lido no QR Code do ingresso
        (por exemplo <code>CINEMAX:CM-1A2B3C4D</code> ou só{" "}
        <code>CM-1A2B3C4D</code>). Cada ingresso só pode ser usado uma vez.
      </p>
      <form className="group-search" onSubmit={handleSubmit}>
        <label className="form-field">
          Código do ingresso
          <input
            value={code}
            autoComplete="off"
            required
            onChange={(event) => setCode(event.target.value)}
          />
        </label>
        <button className="button button-gold" type="submit" disabled={isLoading}>
          {isLoading ? "Validando..." : "Validar"}
        </button>
      </form>
      {error && (
        <p className="validation-result invalid" role="alert">
          ✕ {error}
        </p>
      )}
      {result && (
        <div className="validation-result valid" role="status">
          <strong>✓ {result.message}</strong>
          <span>
            {result.ticket.movie.title} · {formatDateBr(result.ticket.session.date)}{" "}
            às {result.ticket.session.time} · {result.ticket.session.room.name}
          </span>
          <span>Assentos: {result.ticket.seats.join(", ")}</span>
          {result.ticket.snacks.length > 0 && (
            <span>
              Retirar no balcão:{" "}
              {result.ticket.snacks
                .map((snack) => `${snack.quantity} × ${snack.name}`)
                .join(", ")}
            </span>
          )}
        </div>
      )}
    </>
  );
}
