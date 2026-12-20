import { useEffect, useState } from "react";
import { getApiErrorMessage } from "../../services/api";
import { fetchGroup, payGroupShare } from "../../services/cinemaService";
import { formatCents, formatDateBr } from "../../utils/booking";
import { GroupShareCard } from "../tickets/GroupShareCard";

export function GroupPaymentDialog({ initialCode, currentUser, onRequestLogin }) {
  const [code, setCode] = useState(initialCode || "");
  const [group, setGroup] = useState(null);
  const [payment, setPayment] = useState("pix");
  const [status, setStatus] = useState({ loading: false, error: "", paid: null });

  const loadGroup = async (groupCode) => {
    setStatus({ loading: true, error: "", paid: null });
    try {
      setGroup(await fetchGroup(groupCode));
      setStatus({ loading: false, error: "", paid: null });
    } catch (error) {
      setGroup(null);
      setStatus({ loading: false, error: getApiErrorMessage(error), paid: null });
    }
  };

  useEffect(() => {
    if (!currentUser || !initialCode) return;
    let active = true;
    fetchGroup(initialCode)
      .then((result) => {
        if (active) setGroup(result);
      })
      .catch((error) => {
        if (active) {
          setStatus({ loading: false, error: getApiErrorMessage(error), paid: null });
        }
      });
    return () => {
      active = false;
    };
  }, [currentUser, initialCode]);

  if (!currentUser) {
    return (
      <>
        <p>
          Um amigo dividiu a conta do cinema com você. Entre na sua conta (ou
          crie uma) para pagar a sua parte e garantir seu lugar.
        </p>
        <button className="button button-gold" type="button" onClick={onRequestLogin}>
          Entrar para pagar
        </button>
      </>
    );
  }

  const handleSearch = (event) => {
    event.preventDefault();
    if (code.trim()) loadGroup(code.trim());
  };

  const handlePay = async () => {
    setStatus({ loading: true, error: "", paid: null });
    try {
      const result = await payGroupShare(group.code, payment);
      setGroup(result);
      setStatus({ loading: false, error: "", paid: result });
    } catch (error) {
      setStatus({ loading: false, error: getApiErrorMessage(error), paid: null });
    }
  };

  return (
    <div className="group-payment">
      <form className="group-search" onSubmit={handleSearch}>
        <label className="form-field">
          Código do grupo
          <input
            value={code}
            placeholder="GR-000000"
            autoComplete="off"
            required
            onChange={(event) => setCode(event.target.value)}
          />
        </label>
        <button className="button button-outline" type="submit" disabled={status.loading}>
          Buscar
        </button>
      </form>

      {status.error && <p role="alert">{status.error}</p>}

      {group && (
        <>
          <p className="booking-intro">
            {group.movie.title} · {formatDateBr(group.session.date)} às{" "}
            {group.session.time} · {group.cinema.name} · Assentos{" "}
            {group.seats.join(", ")}
          </p>
          <GroupShareCard group={group} showLink={group.is_participant} />

          {status.paid && (
            <p className="success-heading" role="status">
              Pagamento aprovado! Você ganhou +{status.paid.points_earned} pontos.
              {group.status === "complete"
                ? " O grupo está completo e o ingresso já está em Minhas reservas."
                : " O ingresso fica disponível em Minhas reservas quando todos pagarem."}
            </p>
          )}

          {group.can_pay && (
            <>
              <fieldset className="payment-methods">
                <legend>Forma de pagamento</legend>
                <label>
                  <input
                    type="radio"
                    name="group-payment"
                    value="pix"
                    checked={payment === "pix"}
                    onChange={(event) => setPayment(event.target.value)}
                  />{" "}
                  Pix demonstrativo
                </label>
                <label>
                  <input
                    type="radio"
                    name="group-payment"
                    value="card"
                    checked={payment === "card"}
                    onChange={(event) => setPayment(event.target.value)}
                  />{" "}
                  Cartão de demonstração
                </label>
              </fieldset>
              <p className="demo-note payment-warning">
                Protótipo: o pagamento é simulado e nenhum valor é cobrado.
              </p>
              <button
                className="button button-gold"
                type="button"
                disabled={status.loading}
                onClick={handlePay}
              >
                {status.loading
                  ? "Processando..."
                  : `Pagar minha parte · ${formatCents(group.next_share_cents)}`}
              </button>
            </>
          )}
          {!group.can_pay && group.is_participant && !status.paid && (
            <p>Você já participa deste grupo.</p>
          )}
          {group.status === "expired" && (
            <p>O prazo terminou e os assentos foram liberados.</p>
          )}
        </>
      )}
    </div>
  );
}
