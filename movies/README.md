# Frontend CineMax (React + Vite)

## Scripts

```bash
npm install      # instala as dependências
npm run dev      # servidor de desenvolvimento (http://localhost:5173)
npm run build    # build de produção em dist/
npm run preview  # serve o build (http://localhost:4173)
npm run lint     # ESLint
```

A API Python (`../backend`) precisa estar rodando. Em `dev` e `preview`, o
Vite encaminha `/api/*` para `http://127.0.0.1:5000`, exceto os pôsteres em
`public/api/imagem/`, que são servidos pelo próprio frontend.

## Variáveis de ambiente (opcionais)

Crie `movies/.env.local` se precisar mudar os padrões:

| Variável | Padrão | Uso |
| --- | --- | --- |
| `API_PROXY_TARGET` | `http://127.0.0.1:5000` | Para onde o Vite encaminha `/api` |
| `VITE_API_URL` | `/api` | URL base usada pelo axios (ex.: `http://127.0.0.1:5000/api` para chamar a API direto, via CORS) |
| `VITE_MOVIES_ENDPOINT` | `/movies.json` | Endpoint do catálogo de filmes |

## Estrutura

- `src/services/` — cliente axios (token, erros) e chamadas da API
- `src/hooks/` — estado da aplicação (`useCinemaApp`), filmes (`useMovies`) e carga genérica (`useApiData`)
- `src/components/` — seções da página, diálogos e etapas da reserva
- `src/data/cinemaData.js` — textos fixos: gêneros, tipos de ingresso, formas de pagamento
- `src/utils/booking.js` — formatação e cálculos de prévia do pedido

O login guarda o token no `localStorage`. Preços, assentos e totais vêm da
API; o total mostrado antes de finalizar é uma prévia, e o valor oficial é o
calculado pelo servidor.
