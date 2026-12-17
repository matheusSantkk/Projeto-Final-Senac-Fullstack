import { BrandMark } from "../Icons";

export function BrandLogo({ footer = false, ariaLabel }) {
  return (
    <a className="brand" href="#inicio" aria-label={ariaLabel}>
      <BrandMark footer={footer} />
      <span className="brand-word">
        CINE<span>MAX</span>
      </span>
    </a>
  );
}
