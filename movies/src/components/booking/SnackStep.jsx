import { SNACK_KIND_LABELS } from "../../data/cinemaData";
import { formatCurrency, getSnacksTotal } from "../../utils/booking";
import { QuantityControl } from "../ui/QuantityControl";
import { BookingSteps } from "./BookingSteps";

function SnackGroup({ snacks, quantities, onChangeQuantity }) {
  return (
    <div className="snack-list">
      {snacks.map((snack) => {
        const quantity = quantities[snack.id] || 0;
        return (
          <article className="snack-item" key={snack.id}>
            <div className="snack-icon" aria-hidden="true">
              {snack.icon}
            </div>
            <div className="snack-description">
              <h3>{snack.name}</h3>
              <p>{snack.detail}</p>
              <strong>{formatCurrency(snack.price)}</strong>
            </div>
            <QuantityControl
              value={quantity}
              groupLabel={`Quantidade de ${snack.name}`}
              decreaseLabel={`Remover ${snack.name}`}
              increaseLabel={`Adicionar ${snack.name}`}
              disableDecrease={quantity === 0}
              disableIncrease={quantity >= 10}
              onDecrease={() => onChangeQuantity(snack.id, -1)}
              onIncrease={() => onChangeQuantity(snack.id, 1)}
            />
          </article>
        );
      })}
    </div>
  );
}

export function SnackStep({
  booking,
  snacks,
  isLoading,
  error,
  onRetry,
  onChangeQuantity,
  onBack,
  onContinue,
}) {
  const snacksTotal = getSnacksTotal(snacks, booking.snacks);
  const kinds = Object.keys(SNACK_KIND_LABELS).filter((kind) =>
    snacks.some((snack) => snack.kind === kind),
  );

  return (
    <div className="booking-flow">
      <BookingSteps step={4} />
      <p className="booking-intro">
        {booking.movie} · {booking.session.time} · {booking.seats.join(", ")}
      </p>

      {isLoading ? (
        <p role="status">Carregando produtos...</p>
      ) : error ? (
        <div role="alert">
          <p className="form-error">{error}</p>
          <button className="button button-outline" type="button" onClick={onRetry}>
            Tentar novamente
          </button>
        </div>
      ) : (
        kinds.map((kind) => (
          <div key={kind}>
            <h3 className="booking-label">{SNACK_KIND_LABELS[kind]}</h3>
            <SnackGroup
              snacks={snacks.filter((snack) => snack.kind === kind)}
              quantities={booking.snacks}
              onChangeQuantity={onChangeQuantity}
            />
          </div>
        ))
      )}

      <div className="booking-summary-line">
        <span>Comidas e bebidas</span>
        <strong>{formatCurrency(snacksTotal)}</strong>
      </div>
      <div className="flow-actions">
        <button className="button button-outline" type="button" onClick={onBack}>
          Voltar aos assentos
        </button>
        <div>
          {snacksTotal === 0 ? (
            <button
              className="button button-quiet"
              type="button"
              onClick={onContinue}
            >
              Pular
            </button>
          ) : (
            <button
              className="button button-gold"
              type="button"
              onClick={onContinue}
            >
              Pagamento
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
