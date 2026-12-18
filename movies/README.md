# Frontend CineMax (React + Vite)

## Scripts

```bash
npm install      # instala as dependências
npm run dev      # servidor de desenvolvimento (http://localhost:5173)
npm run build    # build de produção em dist/
npm run preview  # serve o build (http://localhost:4173)
npm run lint     # ESLint
```

## Variáveis de ambiente (opcionais)

Crie `movies/.env.local` se quiser apontar para a API Python:

| Variável | Padrão | Uso |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | URL base da API |
| `VITE_MOVIES_ENDPOINT` | `/movies.json` | Endpoint do catálogo de filmes |

Sem essas variáveis, o catálogo vem do arquivo estático
`public/api/movies.json`, que tem o mesmo formato de `GET /api/movies.json`
do backend. Os pôsteres ficam em `public/api/imagem/`.

## Estrutura

- `src/components/` — seções da página, diálogos e etapas da reserva
- `src/hooks/` — estado da aplicação (`useCinemaApp`) e carga de filmes (`useMovies`)
- `src/data/cinemaData.js` — produtos, ingressos, horários e gêneros
- `src/utils/booking.js` — cálculos de preço, datas e reservas salvas no `localStorage`

Login, cadastro e pagamento são demonstrativos: nada é enviado a um servidor
e nenhum valor é cobrado.
