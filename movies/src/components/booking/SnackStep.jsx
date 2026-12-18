import { formatCurrency, getSnacksTotal } from "../../utils/booking";
import { QuantityControl } from "../ui/QuantityControl";
import { BookingSteps } from "./BookingSteps";

function SnackGroup({ snacks, kind, quantities, onChangeQuantity }) {
  return (
    <div className="snack-list">
      {snacks.filter((snack) => snack.kind === kind).map((snack) => (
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
            value={quantities[snack.id]}
            groupLabel={`Quantidade de ${snack.name}`}
            decreaseLabel={`Remover ${snack.name}`}
            increaseLabel={`Adicionar ${snack.name}`}
            disableDecrease={quantities[snack.id] === 0}
            onDecrease={() => onChangeQuantity(snack.id, -1)}
            onIncrease={() => onChangeQuantity(snack.id, 1)}
          />
        </article>
      ))}
    </div>
  );
}

export function SnackStep({
  booking,
  snacks,
  onChangeQuantity,
  onBack,
  onContinue,
}) {
  const snacksTotal = getSnacksTotal(booking.snacks, snacks);

  return (
    <div className="booking-flow">
      <BookingSteps step={4} />
      <p className="booking-intro">
        {booking.movie} · {booking.time} · {booking.seats.join(", ")}
      </p>
      <h3 className="booking-label">Combos para compartilhar</h3>
      <SnackGroup
        snacks={snacks}
        kind="combo"
        quantities={booking.snacks}
        onChangeQuantity={onChangeQuantity}
      />
      <h3 className="booking-label">Itens avulsos</h3>
      <SnackGroup
        snacks={snacks}
        kind="item"
        quantities={booking.snacks}
        onChangeQuantity={onChangeQuantity}
      />
      <div className="booking-summary-line">
        <span>Comidas e bebidas</span>
        <strong>{formatCurrency(snacksTotal)}</strong>
      </div>
      <div className="flow-actions">
        <button className="button button-outline" type="button" onClick={onBack}>
          Voltar aos assentos
        </button>
        <div>
          <button
            className="button button-quiet"
            type="button"
            onClick={onContinue}
          >
            Pular
          </button>{" "}
          <button
            className="button button-gold"
            type="button"
            onClick={onContinue}
          >
            Pagamento
          </button>
        </div>
      </div>
    </div>
  );
}
