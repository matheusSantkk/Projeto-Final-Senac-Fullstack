import { useEffect, useState } from "react";
import { fetchLoyalty } from "../../services/cinemaService";
import { formatCents } from "../../utils/booking";

export function LoyaltyOption({ pointsToUse, maxUsablePoints, disabled, onChange }) {
  const [loyalty, setLoyalty] = useState(null);

  useEffect(() => {
    let active = true;
    fetchLoyalty()
      .then((result) => {
        if (active) setLoyalty(result);
      })
      .catch(() => {
        if (active) setLoyalty(null);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!loyalty) return null;

  const usable = Math.min(loyalty.balance, maxUsablePoints);
  const discountCents = usable * loyalty.point_value_cents;

  return (
    <fieldset className="extra-option">
      <legend>Pontos CineMax · nível {loyalty.level.name}</legend>
      {loyalty.balance === 0 ? (
        <p className="extra-hint">
          Você ainda não tem pontos. Esta compra já começa a acumular: 1 ponto
          por real pago.
        </p>
      ) : (
        <label className="extra-check">
          <input
            type="checkbox"
            checked={pointsToUse > 0}
            disabled={disabled || usable === 0}
            onChange={(event) => onChange(event.target.checked ? usable : 0)}
          />
          <span>
            Usar {usable} de {loyalty.balance} ponto(s) e ganhar{" "}
            <strong>{formatCents(discountCents)}</strong> de desconto
          </span>
        </label>
      )}
    </fieldset>
  );
}

export function SplitOption({ ticketCount, participants, shares, disabled, onChange }) {
  if (ticketCount < 2) return null;

  const options = Array.from({ length: ticketCount - 1 }, (_, index) => index + 2);

  return (
    <fieldset className="extra-option">
      <legend>Dividir a conta com amigos</legend>
      <label className="form-field">
        Quem vai pagar?
        <select
          value={participants}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
        >
          <option value={1}>Só eu pago tudo</option>
          {options.map((count) => (
            <option key={count} value={count}>
              Dividir entre {count} pessoas
            </option>
          ))}
        </select>
      </label>
      {participants > 1 && (
        <p className="extra-hint">
          Você paga <strong>{formatCents(shares[0])}</strong> agora e cada amigo
          paga <strong>{formatCents(shares[1])}</strong> pelo link do grupo. Os
          assentos ficam guardados por até 30 minutos; se alguém não pagar a
          tempo, eles são liberados e o seu pagamento é estornado.
        </p>
      )}
    </fieldset>
  );
}
