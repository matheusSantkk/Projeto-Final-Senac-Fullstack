export function CardFields() {
  return (
    <div className="form-grid">
      <label className="form-field full">
        Nome impresso no cartão
        <input
          name="cardholder"
          autoComplete="cc-name"
          placeholder="NOME PARA DEMONSTRAÇÃO"
          required
        />
      </label>
      <label className="form-field full">
        Número de demonstração
        <input
          name="cardnumber"
          inputMode="numeric"
          autoComplete="off"
          placeholder="0000 0000 0000 0000"
          pattern="[0-9 ]{12,19}"
          minLength={12}
          maxLength={19}
          required
        />
      </label>
      <label className="form-field">
        Validade
        <input
          name="expiry"
          autoComplete="off"
          placeholder="MM/AA"
          pattern="[0-9]{2}/[0-9]{2}"
          maxLength={5}
          required
        />
      </label>
      <label className="form-field">
        CVV
        <input
          name="cvv"
          inputMode="numeric"
          autoComplete="off"
          placeholder="000"
          pattern="[0-9]{3,4}"
          minLength={3}
          maxLength={4}
          required
        />
      </label>
    </div>
  );
}
