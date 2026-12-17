export function QuantityControl({
  value,
  groupLabel,
  decreaseLabel,
  increaseLabel,
  disableDecrease,
  disableIncrease = false,
  onDecrease,
  onIncrease,
}) {
  return (
    <div className="quantity-control" aria-label={groupLabel}>
      <button
        type="button"
        aria-label={decreaseLabel}
        disabled={disableDecrease}
        onClick={onDecrease}
      >
        −
      </button>
      <span>{value}</span>
      <button
        type="button"
        aria-label={increaseLabel}
        disabled={disableIncrease}
        onClick={onIncrease}
      >
        +
      </button>
    </div>
  );
}
