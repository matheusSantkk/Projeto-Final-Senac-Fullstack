# Projeto Final Senac — Fullstack (CineMax)

Protótipo de site de cinema com catálogo de filmes, escolha de sessão,
ingressos, assentos, combos e pagamento simulado.

| Pasta | Conteúdo |
| --- | --- |
| [`movies/`](movies/README.md) | Frontend em React + Vite |
| [`backend/`](backend/README.md) | API REST em Python (Flask), com dados em memória |

## Execução rápida

Frontend:

```bash
cd movies
npm install
npm run dev
```

Backend (opcional; veja `backend/README.md` para Windows):

```bash
python3 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
backend/.venv/bin/python backend/app.py
```

Por padrão o frontend lê o catálogo de `movies/public/api/movies.json`. Para
usar a API Python, crie `movies/.env.local` com
`VITE_API_URL=http://127.0.0.1:5000/api`. As demais etapas da reserva
(login, sessões, pedidos) ainda são demonstrativas no frontend e ficam salvas
apenas no navegador.
