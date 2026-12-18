export const STORAGE_KEY = "cinemax-demo-reservations";

export const GENRE_OPTIONS = [
  { value: "all", label: "Todos os gêneros", chipLabel: "Todos" },
  { value: "Drama", label: "Drama", chipLabel: "Drama" },
  {
    value: "Ficção científica",
    label: "Ficção científica",
    chipLabel: "Ficção científica",
  },
  { value: "Aventura", label: "Aventura", chipLabel: "Aventura" },
  { value: "Animação", label: "Animação", chipLabel: "Animação" },
];

export const SNACKS = [
  {
    id: "combo-cine",
    name: "Combo Cine",
    detail: "Pipoca grande + 2 refrigerantes",
    price: 52,
    icon: "🍿",
    kind: "combo",
  },
  {
    id: "combo-familia",
    name: "Combo Família",
    detail: "2 pipocas grandes + 4 refrigerantes",
    price: 84,
    icon: "🍿",
    kind: "combo",
  },
  {
    id: "pipoca-pequena",
    name: "Pipoca pequena",
    detail: "Pipoca clássica individual",
    price: 18,
    icon: "🍿",
    kind: "item",
  },
  {
    id: "pipoca-media",
    name: "Pipoca média",
    detail: "Pipoca clássica para compartilhar",
    price: 23,
    icon: "🍿",
    kind: "item",
  },
  {
    id: "pipoca",
    name: "Pipoca grande",
    detail: "Clássica, para compartilhar",
    price: 28,
    icon: "🍿",
    kind: "item",
  },
  {
    id: "refri",
    name: "Refrigerante",
    detail: "Copo de 700 ml",
    price: 16,
    icon: "🥤",
    kind: "item",
  },
  {
    id: "agua",
    name: "Água",
    detail: "Garrafa de 500 ml",
    price: 10,
    icon: "💧",
    kind: "item",
  },
  {
    id: "chocolate",
    name: "Chocolate",
    detail: "Barra individual",
    price: 12,
    icon: "🍫",
    kind: "item",
  },
];

export const TICKET_OPTIONS = [
  {
    type: "full",
    title: "Inteira",
    detail: "Ingresso integral",
    price: 32,
  },
  {
    type: "half",
    title: "Meia-entrada",
    detail: "Mediante comprovação na entrada",
    price: 16,
  },
];

export const SESSION_TIMES = ["14:20", "17:10", "20:00", "22:40"];

export const BASE_OCCUPIED_SEATS = ["A3", "B6", "C2", "D7", "F4"];

export const SEAT_ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"];

export const BOOKING_STEPS = [
  "Sessão",
  "Ingressos",
  "Assentos",
  "Combos",
  "Pagamento",
];
