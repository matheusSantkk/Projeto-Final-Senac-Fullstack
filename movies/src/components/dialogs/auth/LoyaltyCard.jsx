import { useEffect, useState } from "react";
import { getApiErrorMessage } from "../../../services/api";
import { fetchLoyalty } from "../../../services/cinemaService";
import { formatCents, formatDateTimeBr } from "../../../utils/booking";

export function LoyaltyCard() {
  const [loyalty, setLoyalty] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchLoyalty()
      .then((result) => {
        if (active) setLoyalty(result);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError));
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) return <p role="alert">{error}</p>;
  if (!loyalty) return <p>Carregando seus pontos...</p>;

  const { level, next_level: nextLevel } = loyalty;
  const progress = nextLevel
    ? ((loyalty.points_earned - level.min_points) /
        (nextLevel.min_points - level.min_points)) *
      100
    : 100;

  return (
    <section className={`loyalty-card level-${level.id}`} aria-label="Pontos CineMax">
      <div className="loyalty-heading">
        <span className="eyebrow">Fidelidade CineMax</span>
        <span className="level-badge">Nível {level.name}</span>
      </div>
      <p className="loyalty-balance">
        <strong>{loyalty.balance}</strong> pontos
        <span>valem {formatCents(loyalty.balance_value_cents)} de desconto</span>
      </p>
      <div
        className="group-progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        aria-label="Progresso até o próximo nível"
      >
        <span style={{ width: `${Math.min(100, progress)}%` }} />
      </div>
      <p className="extra-hint">
        {nextLevel
          ? `Faltam ${loyalty.points_to_next_level} pontos para o nível ${nextLevel.name} (+${nextLevel.bonus_percent}% de pontos em cada compra).`
          : "Você está no nível máximo!"}
        {level.bonus_percent > 0 &&
          ` Seu bônus atual: +${level.bonus_percent}% de pontos.`}
      </p>
      <p className="extra-hint">
        Ganhe 1 ponto por real pago e use no pagamento: cada ponto vale{" "}
        {formatCents(loyalty.point_value_cents)}.
      </p>
      {loyalty.history.length > 0 && (
        <ul className="loyalty-history">
          {loyalty.history.slice(0, 5).map((entry, index) => (
            <li key={`${entry.created_at}-${index}`}>
              <span>
                {entry.description}
                <small>{formatDateTimeBr(entry.created_at)}</small>
              </span>
              <strong className={entry.points < 0 ? "negative" : "positive"}>
                {entry.points > 0 ? "+" : ""}
                {entry.points}
              </strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
