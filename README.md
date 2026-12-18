# Projeto Final Senac — Fullstack (CineMax)

Site de cinema com catálogo de filmes, cadastro/login, escolha de sessão,
ingressos, assentos, combos e pagamento simulado.

| Pasta | Conteúdo |
| --- | --- |
| [`movies/`](movies/README.md) | Frontend em React + Vite |
| [`backend/`](backend/README.md) | API REST em Python (Flask), com dados em memória |

## Como rodar

O frontend depende da API; inicie os dois, cada um em um terminal.

Backend (comandos para Windows em `backend/README.md`):

```bash
python3 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
backend/.venv/bin/python backend/app.py
```

Frontend:

```bash
cd movies
npm install
npm run dev
```

Acesse `http://localhost:5173`. O Vite encaminha as chamadas `/api` para a
API em `http://127.0.0.1:5000`.

Os dados (contas, pedidos e assentos ocupados) ficam na memória da API e são
apagados quando ela é reiniciada. O pagamento é sempre simulado.
