import { CalendarIcon, HeartIcon, ShieldCheckIcon } from "./Icons";

const BENEFITS = [
  {
    icon: ShieldCheckIcon,
    text: "Escolha seu assento com facilidade",
  },
  {
    icon: CalendarIcon,
    text: "Consulte sessões e horários",
  },
  {
    icon: HeartIcon,
    text: "Adicione seu combo ao pedido",
  },
];

export function Benefits() {
  return (
    <section className="benefits" aria-label="Vantagens CineMax">
      <div className="shell benefit-row">
        {BENEFITS.map(({ icon: Icon, text }) => (
          <div className="benefit" key={text}>
            <Icon />
            <span>{text}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
