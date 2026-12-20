export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDateBr(isoDate) {
  return isoDate.split("-").reverse().join("/");
}

export function makeDateOptions(sessions) {
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
  return [...new Set(sessions.map((session) => session.date))].map((value) => {
    const date = new Date(`${value}T12:00:00`);
    return {
      value,
      label: formatter.format(date).replace(".", ""),
    };
  });
}

export function createInitialBooking(movie = "") {
  return {
    movie,
    date: "",
    time: "",
    sessionId: null,
    tickets: { full: 0, half: 0 },
    seats: [],
    snacks: {},
    payment: "pix",
    pointsToUse: 0,
    splitParticipants: 1,
  };
}

export function getTicketCount(tickets) {
  return tickets.full + tickets.half;
}

export function getTicketTotal(tickets, ticketPrices) {
  const fullPrice = ticketPrices?.full_cents ?? 3200;
  const halfPrice = ticketPrices?.half_cents ?? 1600;
  return (tickets.full * fullPrice + tickets.half * halfPrice) / 100;
}

export function getSnacksTotal(selectedSnacks, snackCatalog = []) {
  return snackCatalog.reduce(
    (total, snack) => total + snack.price * (selectedSnacks[snack.id] || 0),
    0,
  );
}

export const POINT_VALUE_CENTS = 5;

export function formatCents(cents) {
  return formatCurrency(cents / 100);
}

/** Espelha a regra do backend: centavos que sobram ficam com quem organiza. */
export function splitAmount(amountCents, participants) {
  const share = Math.floor(amountCents / participants);
  const remainder = amountCents - share * participants;
  return [share + remainder, ...Array(participants - 1).fill(share)];
}

export function getGroupLink(code) {
  return `${window.location.origin}${window.location.pathname}?grupo=${code}`;
}

export const ORDER_STATUS_LABELS = {
  confirmed: "Confirmado",
  awaiting_group: "Aguardando o grupo",
  used: "Ingresso utilizado",
  expired: "Expirado — grupo não concluído",
};

export function formatDateTimeBr(isoDateTime) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoDateTime));
}
