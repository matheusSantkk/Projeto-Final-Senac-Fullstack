import { useState } from "react";
import { formatCents, formatDateTimeBr, getGroupLink } from "../../utils/booking";

const SHARE_STATUS = {
  paid: "Pago",
  pending: "Pendente",
  refunded: "Estornado",
};

export function GroupShareCard({ group, showLink = true }) {
  const [copied, setCopied] = useState(false);
  const link = getGroupLink(group.code);
  const paidCount = group.shares.filter((share) => share.status === "paid").length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="group-card" aria-label="Pagamento em grupo">
      <div className="group-card-heading">
        <strong>Grupo {group.code}</strong>
        <span>
          {paidCount} de {group.participants} pagamento(s)
        </span>
      </div>
      <div
        className="group-progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={group.participants}
        aria-valuenow={paidCount}
        aria-label="Partes pagas"
      >
        <span style={{ width: `${(paidCount / group.participants) * 100}%` }} />
      </div>
      <ul className="group-shares">
        {group.shares.map((share) => (
          <li key={share.number} className={`share-${share.status}`}>
            <span>{share.payer_name || `Parte ${share.number}`}</span>
            <span>{formatCents(share.amount_cents)}</span>
            <span>{SHARE_STATUS[share.status]}</span>
          </li>
        ))}
      </ul>
      {group.status === "pending" && (
        <>
          <p className="extra-hint">
            Prazo para os amigos pagarem: até {formatDateTimeBr(group.deadline)}.
          </p>
          {showLink && (
            <div className="group-link">
              <input
                readOnly
                value={link}
                aria-label="Link do grupo"
                onFocus={(event) => event.target.select()}
              />
              <button
                className="button button-outline"
                type="button"
                onClick={handleCopy}
              >
                {copied ? "Copiado!" : "Copiar link"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
