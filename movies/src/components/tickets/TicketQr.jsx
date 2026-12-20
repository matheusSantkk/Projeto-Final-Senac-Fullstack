import { QRCodeSVG } from "qrcode.react";

export function TicketQr({ value, reference, caption }) {
  return (
    <figure className="ticket-qr">
      <div className="ticket-qr-code">
        <QRCodeSVG
          value={value}
          size={168}
          level="M"
          marginSize={2}
          title={`QR Code do ingresso ${reference}`}
        />
      </div>
      <figcaption>
        <strong>{reference}</strong>
        <span>{caption || "Apresente este código na entrada da sala."}</span>
      </figcaption>
    </figure>
  );
}
