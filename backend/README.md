# Backend Python do CineMax

API REST em Python usando Flask e Flask-CORS. Contas, tokens, reservas e pedidos
são persistidos em SQLite no arquivo `backend/cinemax.sqlite3` por padrão.
Filmes, cinemas, produtos e sessões futuras são dados de demonstração mantidos
no código e sem endpoints de administração.

## Instalação e execução (Windows)

Na raiz do repositório, crie o ambiente virtual se ainda não existir e instale
as dependências:

```powershell
py -3 -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

Inicie o servidor usando o comando solicitado:

```powershell
backend\.venv\Scripts\python.exe backend\app.py
```

Por padrão, a API fica em `http://127.0.0.1:5000`. O CORS permite as origens
locais usuais do Vite (`localhost` e `127.0.0.1`, porta `5173` ou `4173`).
Copie `backend/.env.example` para `backend/.env` para personalizar o ambiente.
O arquivo `.env` não deve ser versionado. `DATABASE_PATH` seleciona o arquivo
SQLite e seu diretório é criado automaticamente; caminhos relativos são
resolvidos a partir da pasta `backend`.

## Endpoints

| Método | Endpoint | Acesso |
| --- | --- | --- |
| GET | `/api/health` | Público |
| GET | `/api/movies.json`, `/api/movies`, `/api/filmes` | Público; aceita `?q=termo` |
| GET | `/api/movies/<id>`, `/api/filmes/<id>` | Público |
| POST | `/api/auth/register` | Cadastro |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Bearer token |
| GET | `/api/me` | Bearer token |
| GET | `/api/cinemas` | Público |
| GET | `/api/sessions` ou `/api/sessoes` | Público; filtros `movie_id`, `cinema_id` e `date` |
| GET | `/api/sessions/<id>` ou `/api/sessoes/<id>` | Público |
| GET | `/api/sessions/<id>/seats` ou `/api/sessoes/<id>/assentos` | Público |
| POST | `/api/reservas` | Bearer token |
| GET | `/api/snacks` ou `/api/produtos` | Público |
| POST | `/api/orders` ou `/api/pedidos` | Bearer token |
| GET | `/api/orders/<id>` ou `/api/pedidos/<id>` | Bearer token |
| GET | `/api/me/orders`, `/api/meus-pedidos` ou `/api/pedidos` | Bearer token |
| POST | `/api/pagamentos` | Bearer token |
| GET | `/api/grupos/<código>` | Bearer token |
| POST | `/api/grupos/<código>/pagar` | Bearer token |
| GET | `/api/me/fidelidade` ou `/api/me/loyalty` | Bearer token |
| POST | `/api/ingressos/validar` | Bearer token |
| GET | `/api/filmes/<id>/avaliacoes` ou `/api/movies/<id>/reviews` | Público; Bearer opcional |
| POST | `/api/filmes/<id>/avaliacoes` ou `/api/movies/<id>/reviews` | Bearer token |

O token retornado no cadastro/login deve ser enviado no cabeçalho
`Authorization: Bearer <access_token>`. O pedido envia `session_id`, contagens
em `tickets`, lista `seats`, quantidades em `snacks` e `payment_method`
(`pix`, `card` ou `cash`). Opcionalmente, `points_to_use` aplica desconto com
pontos de fidelidade e `split_participants` divide a conta em grupo. A API
calcula os valores; o frontend não deve enviar totais como fonte de verdade.
Os testes das funcionalidades de grupo, fidelidade, QR Code e avaliações
ficam em `tests/test_diferenciais.py`.

O pagamento continua simulado. Para testar aprovação/recusa em `/api/pagamentos`,
envie `method`, `amount_cents` e `simulation` (`approved` ou `refused`). Não
envie dados bancários. Um pedido pode usar `payment_simulation: "refused"` para
testar uma recusa sem criar o pedido nem reservar seus assentos. Nenhum provedor
real de pagamento está configurado.

Os dados do catálogo de filmes mantêm o formato JSON consumido pelo serviço
React existente em `GET /api/movies.json`. O frontend usa os endpoints de
autenticação, sessões, assentos, produtos, pedidos e histórico. No Vite, as
rotas `/api` são encaminhadas para `http://127.0.0.1:5000`.

## Testes

```powershell
Set-Location backend
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

O adaptador SQLite e as tabelas são definidos em `services/sqlite_store.py`.
As alterações de assentos e pedidos são confirmadas em uma transação SQLite.
Os dados do catálogo/sessões são sementes de demonstração; usuários, tokens,
reservas, assentos vendidos e pedidos sobrevivem a reinicializações.

Para executar os testes no Linux/macOS:

```sh
cd backend
python3 -m pip install -r requirements.txt
python3 -m unittest discover -s tests -v
```
