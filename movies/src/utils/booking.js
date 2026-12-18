import { SNACKS, STORAGE_KEY, TICKET_OPTIONS } from "../data/cinemaData";

const TICKET_PRICES = Object.fromEntries(
  TICKET_OPTIONS.map((ticket) => [ticket.type, ticket.price]),
);

export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDateBr(isoDate) {
  return isoDate.split("-").reverse().join("/");
}

export function readReservations() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];
  const reservations = JSON.parse(saved);
  if (!Array.isArray(reservations)) {
    throw new Error("Não foi possível ler as reservas salvas.");
  }
  return reservations.filter(
    (item) =>
      item &&
      typeof item.movie === "string" &&
      typeof item.date === "string" &&
      typeof item.time === "string" &&
      Array.isArray(item.seats) &&
      typeof item.total === "number" &&
      typeof item.reference === "string",
  );
}

export function saveReservation(reservation) {
  const reservations = readReservations();
  reservations.unshift(reservation);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations.slice(0, 20)));
}

function toIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function makeDateOptions(today = new Date()) {
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + index,
    );
    return {
      value: toIsoDate(date),
      label: formatter.format(date).replaceAll(".", ""),
    };
  });
}

export function isSessionInPast(isoDate, time, now = new Date()) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(year, month - 1, day, hours, minutes) <= now;
}

export function createInitialBooking(movie = "") {
  return {
    movie,
    date: makeDateOptions()[0].value,
    time: "",
    tickets: { full: 0, half: 0 },
    seats: [],
    snacks: Object.fromEntries(SNACKS.map((snack) => [snack.id, 0])),
    payment: "pix",
  };
}

export function getTicketCount(tickets) {
  return tickets.full + tickets.half;
}

export function getTicketPrice(type) {
  return TICKET_PRICES[type] ?? 0;
}

export function getTicketTotal(tickets) {
  return (
    tickets.full * getTicketPrice("full") + tickets.half * getTicketPrice("half")
  );
}

export function getSnacksTotal(selectedSnacks) {
  return SNACKS.reduce(
    (total, snack) => total + snack.price * (selectedSnacks[snack.id] || 0),
    0,
  );
}

export function getReservedSeats(movie, date, time) {
  return readReservations()
    .filter(
      (item) => item.movie === movie && item.date === date && item.time === time,
    )
    .flatMap((item) => item.seats);
}
