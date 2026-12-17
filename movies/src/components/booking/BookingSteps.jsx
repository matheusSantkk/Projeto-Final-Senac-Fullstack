import { BOOKING_STEPS } from "../../data/cinemaData";

export function BookingSteps({ step }) {
  return (
    <ol className="booking-steps" aria-label="Etapas da reserva">
      {BOOKING_STEPS.map((label, index) => {
        const stepNumber = index + 1;
        const className =
          stepNumber === step
            ? "current"
            : stepNumber < step
              ? "complete"
              : "";
        return (
          <li className={className} key={label}>
            {label}
          </li>
        );
      })}
    </ol>
  );
}
