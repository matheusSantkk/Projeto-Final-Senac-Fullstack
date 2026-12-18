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

export const TICKET_OPTIONS = [
  {
    type: "full",
    title: "Inteira",
    detail: "Ingresso integral",
  },
  {
    type: "half",
    title: "Meia-entrada",
    detail: "Mediante comprovação na entrada",
  },
];

export const PAYMENT_OPTIONS = [
  { value: "pix", label: "Pix" },
  { value: "card", label: "Cartão" },
  { value: "cash", label: "Dinheiro na bilheteria" },
];

export const SNACK_KIND_LABELS = {
  combo: "Combos para compartilhar",
  item: "Itens avulsos",
};

export const BOOKING_STEPS = [
  "Sessão",
  "Ingressos",
  "Assentos",
  "Combos",
  "Pagamento",
];
