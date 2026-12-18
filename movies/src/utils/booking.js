export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDateBr(isoDate) {
  return isoDate.split("-").reverse().join("/");
}

const dateLabelFormatter = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});

export function formatDateLabel(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const label = dateLabelFormatter
    .format(new Date(year, month - 1, day))
    .replaceAll(".", "");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function createInitialBooking(movie = null) {
  return {
    movieId: movie?.id || "",
    movie: movie?.title || "",
    date: "",
    session: null,
    tickets: { full: 0, half: 0 },
    seats: [],
    snacks: {},
    payment: "pix",
  };
}

export function getTicketCount(tickets) {
  return tickets.full + tickets.half;
}

export function getTicketPrice(session, type) {
  return session?.ticket_prices?.[type] ?? 0;
}

export function getTicketTotal(session, tickets) {
  return (
    tickets.full * getTicketPrice(session, "full") +
    tickets.half * getTicketPrice(session, "half")
  );
}

export function getSnacksTotal(snacks, selectedSnacks) {
  return snacks.reduce(
    (total, snack) => total + snack.price * (selectedSnacks[snack.id] || 0),
    0,
  );
}

export function buildOrderPayload(booking) {
  return {
    session_id: booking.session.id,
    tickets: { ...booking.tickets },
    seats: [...booking.seats],
    snacks: Object.fromEntries(
      Object.entries(booking.snacks).filter(([, quantity]) => quantity > 0),
    ),
    payment_method: booking.payment,
  };
}
