# CineMax — Projeto Final Senac Fullstack

Aplicação demonstrativa de cinema com frontend React/Vite e API REST Flask.
É possível consultar filmes e sessões, criar uma conta, selecionar assentos e
produtos, simular um pagamento e consultar pedidos anteriores.

> **Importante:** este projeto é um protótipo acadêmico. O pagamento é sempre
> simulado, não há cobrança real e não se deve informar dados bancários. Os
> filmes, cinemas, produtos e sessões são dados demonstrativos.

## Índice

- [Requisitos](#requisitos)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Instalação e execução](#instalação-e-execução)
- [Configuração](#configuração)
- [Como usar a aplicação](#como-usar-a-aplicação)
- [API REST](#api-rest)
- [Autenticação e conta](#autenticação-e-conta)
- [Testes e validações](#testes-e-validações)
- [Persistência e dados](#persistência-e-dados)
- [Solução de problemas](#solução-de-problemas)

## Requisitos

- Python 3.10 ou superior.
- Node.js 20.19+ ou 22.12+ e npm (requisito do Vite).
- Git, caso ainda não tenha clonado o repositório.

O SQLite já faz parte da biblioteca padrão do Python; não é necessário instalar
ou iniciar um servidor de banco de dados separado.

## Estrutura do projeto

```text
.
├── backend/
│   ├── app.py                 # Aplicação Flask e configuração da API
│   ├── requirements.txt       # Dependências Python
│   ├── routes/                # Rotas REST
│   ├── services/              # Persistência, reservas e pagamento simulado
│   └── tests/                 # Testes de API
└── movies/
    ├── package.json           # Scripts e dependências do frontend
    ├── vite.config.js         # Configuração do Vite e proxy /api
    ├── public/api/            # Imagens locais dos filmes
    └── src/                   # Aplicação React, componentes e serviços
```

## Instalação e execução

Execute o backend e o frontend em **dois terminais**. Os comandos abaixo partem
da raiz do repositório.

### Linux ou macOS

Crie o ambiente Python e instale as dependências:

```sh
python3 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
```

Inicie a API:

```sh
backend/.venv/bin/python backend/app.py
```

Em outro terminal, instale as dependências do frontend e inicie o Vite:

```sh
cd movies
npm ci
npm run dev
```

Abra a URL exibida pelo Vite, normalmente <http://localhost:5173>.

### Windows (PowerShell)

Crie o ambiente Python e instale as dependências:

```powershell
py -3 -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

Inicie a API:

```powershell
backend\.venv\Scripts\python.exe backend\app.py
```

Em outro terminal, instale as dependências do frontend e inicie o Vite:

```powershell
Set-Location movies
npm ci
npm run dev
```

Abra a URL exibida pelo Vite, normalmente <http://localhost:5173>.

### Endereços padrão

| Serviço | Endereço |
| --- | --- |
| Frontend (Vite) | <http://localhost:5173> |
| API (Flask) | <http://127.0.0.1:5000/api> |
| Health check | <http://127.0.0.1:5000/api/health> |

Durante o desenvolvimento, o Vite encaminha automaticamente as requisições
`/api` para `http://127.0.0.1:5000`. Portanto, inicie o backend antes de usar
login, sessões, assentos, produtos ou pedidos. A listagem de filmes também é
carregada pela API.

## Configuração

O backend lê variáveis do ambiente e, opcionalmente, de `backend/.env`.
Personalizações locais podem começar a partir do exemplo:

```sh
cp backend/.env.example backend/.env
```

No PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
```

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Interface de rede em que o Flask escuta. |
| `PORT` | `5000` | Porta da API. |
| `DEBUG` | `false` | Ativa o modo debug do Flask quando igual a `true`. |
| `DATABASE_PATH` | `backend/cinemax.sqlite3` | Caminho do arquivo SQLite. Caminhos relativos são resolvidos a partir de `backend/`. |
| `CORS_ORIGINS` | `http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:4173` e `http://127.0.0.1:4173` | Origens autorizadas para chamadas cross-origin. Separe várias origens por vírgula. |
| `VITE_API_URL` | `/api` | URL base da API usada pelo frontend. No desenvolvimento, mantenha `/api` para usar o proxy do Vite. |

O arquivo `.env` e o banco local não devem ser enviados ao Git. Não coloque
senhas, tokens ou chaves de serviços no código ou neste README.

Para mudar a porta da API, configure `PORT` e ajuste o proxy `server.proxy` e
`preview.proxy` em `movies/vite.config.js` para apontar à nova porta. O proxy
faz as chamadas do frontend parecerem da mesma origem; se configurar o
frontend para chamar a API diretamente, configure `VITE_API_URL` e inclua a
origem do frontend em `CORS_ORIGINS`.

## Como usar a aplicação

1. Abra a página inicial e consulte os filmes em cartaz.
2. Selecione **Ver sessões**. É necessário entrar ou cadastrar uma conta para
   iniciar uma compra.
3. Escolha uma data e uma sessão, e então selecione as quantidades de ingressos.
4. Selecione um assento disponível para cada ingresso.
5. Escolha produtos, se desejar.
6. Selecione Pix ou cartão demonstrativo e finalize. **As duas opções são
   simulações:** não é solicitada nem enviada informação bancária.
7. A confirmação e o histórico são carregados dos pedidos associados à conta.

### Diferenciais do CineMax

- **Ingresso com QR Code:** a confirmação e **Minhas reservas** exibem um QR
  Code com o conteúdo `CINEMAX:<referência>`. Em **Validar ingresso
  (portaria)**, no rodapé, a equipe digita o código lido para registrar a
  entrada. Cada ingresso só pode ser usado uma vez, e ingressos de grupos ainda
  não quitados são recusados. Nesta demonstração, qualquer conta logada pode
  validar ingressos.
- **Compra em grupo:** com dois ou mais ingressos, o organizador pode dividir a
  conta entre 2 pessoas e o número de ingressos. Ele paga a primeira parte (que
  fica com os centavos que sobram da divisão) e recebe um link
  `/?grupo=GR-XXXXXX`. Cada amigo abre o link, entra na conta e paga a própria
  parte. Os assentos ficam guardados por até 30 minutos (ou até o início da
  sessão). Se alguém não pagar a tempo, os assentos são liberados, as partes
  pagas são marcadas como estornadas e os pontos são devolvidos.
- **Fidelidade com pontos:** cada real pago gera 1 ponto. Os níveis Bronze
  (0), Prata (300 pontos ganhos, +10% de bônus) e Ouro (800, +25%) dependem
  do total já ganho em compras. No pagamento, os pontos podem ser usados como
  desconto: cada ponto vale R$ 0,05. **Minha conta** mostra o saldo, o nível e o
  extrato.
- **Avaliações verificadas:** no detalhe do filme, só quem tem um pedido
  confirmado ou utilizado daquele filme pode publicar ou editar uma avaliação,
  exibida com o selo "Ingresso verificado". Os comentários fixos antigos
  continuam aparecendo como demonstrativos.

A conta é criada pela API. O token de acesso fica em `sessionStorage` do
navegador e é enviado em chamadas autenticadas. Sair revoga o token no backend.
Nome e e-mail digitados na etapa de pagamento são usados apenas na confirmação
exibida naquela sessão; o frontend não os envia ao endpoint de pedidos.

### Chamadas feitas pelo frontend

| Funcionalidade da interface | Requisições |
| --- | --- |
| Carregar catálogo | `GET /api/movies.json` |
| Cadastrar ou entrar | `POST /api/auth/register`, `POST /api/auth/login` |
| Restaurar conta e sair | `GET /api/me`, `POST /api/auth/logout` |
| Carregar programação e produtos | `GET /api/sessions?movie_id=<id>`, `GET /api/snacks` |
| Mostrar disponibilidade | `GET /api/sessions/<id>/seats` |
| Finalizar compra | `POST /api/orders` |
| Consultar histórico | `GET /api/me/orders` |
| Saldo e extrato de pontos | `GET /api/me/fidelidade` |
| Ver e pagar parte do grupo | `GET /api/grupos/<código>`, `POST /api/grupos/<código>/pagar` |
| Validar ingresso na portaria | `POST /api/ingressos/validar` |
| Avaliações do filme | `GET` e `POST /api/filmes/<id>/avaliacoes` |

As demais rotas documentadas abaixo também estão disponíveis para clientes,
mas não são chamadas atualmente pela interface, incluindo os aliases em
português, o cadastro de reserva temporária e a simulação isolada de pagamento.

## API REST

Todas as rotas são prefixadas por `/api`. Os corpos das requisições devem ser
JSON; respostas de erro usam o formato:

```json
{
  "error": {
    "code": "invalid_body",
    "message": "Descrição do erro."
  }
}
```

### Saúde

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Público | Verifica a API; retorna `status` e o tipo de armazenamento (`sqlite`). |

### Filmes

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/movies.json` | Público | Lista filmes no formato consumido pelo frontend; aceita `?q=termo`. |
| `GET` | `/api/movies` | Público | Alias da listagem de filmes; aceita `?q=termo`. |
| `GET` | `/api/filmes` | Público | Alias em português; aceita `?q=termo`. |
| `GET` | `/api/movies/<movie_id>` | Público | Retorna um filme pelo identificador. |
| `GET` | `/api/filmes/<movie_id>` | Público | Alias em português do detalhe do filme. |

O filtro `q` pesquisa no título e na descrição. Filme inexistente retorna `404`.

### Autenticação e conta

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Público | Cria uma conta e retorna usuário e token. |
| `POST` | `/api/auth/login` | Público | Autentica uma conta e retorna usuário e token. |
| `POST` | `/api/auth/logout` | Bearer | Revoga o token atual. |
| `GET` | `/api/me` | Bearer | Retorna os dados da conta autenticada. |

Exemplo de cadastro:

```json
{
  "name": "Ana Silva",
  "email": "ana@example.com",
  "password": "senha123",
  "confirm_password": "senha123"
}
```

O nome deve conter nome e sobrenome; a senha deve ter ao menos seis
caracteres. O e-mail é único, sem distinção entre maiúsculas e minúsculas.
Cadastro retorna `201`; e-mail já cadastrado retorna `409`. Login recebe
`email` e `password`; credenciais incorretas retornam `401`.

O token retornado em `access_token` é enviado assim:

```http
Authorization: Bearer <access_token>
```

Tokens expiram após 24 horas por padrão.

### Cinemas e sessões

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/cinemas` | Público | Lista os cinemas demonstrativos. |
| `GET` | `/api/sessions` | Público | Lista sessões futuras; permite filtrar por `movie_id`, `cinema_id` e `date`. |
| `GET` | `/api/sessoes` | Público | Alias em português da listagem de sessões. |
| `GET` | `/api/sessions/<session_id>` | Público | Retorna os dados de uma sessão. |
| `GET` | `/api/sessoes/<session_id>` | Público | Alias em português do detalhe da sessão. |

Use a data no formato `AAAA-MM-DD`; formato inválido retorna `400`. As sessões
demonstrativas são geradas para os próximos 14 dias.

### Assentos e reserva temporária

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/sessions/<session_id>/seats` | Público | Retorna mapa e estado dos assentos (`available`, `reserved` ou `occupied`). |
| `GET` | `/api/sessoes/<session_id>/assentos` | Público | Alias em português do mapa de assentos. |
| `POST` | `/api/reservas` | Bearer | Reserva temporariamente de 1 a 8 assentos por 10 minutos. |

Exemplo de reserva:

```json
{
  "session_id": 1,
  "seats": ["A1", "A2"]
}
```

A resposta inclui `reservation_id` e `expires_at`. Assentos indisponíveis
retornam `409`. O frontend consulta o mapa de assentos e envia o pedido
diretamente; a rota de reserva temporária está disponível para clientes que
precisem manter assentos antes de criar o pedido.

### Produtos

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/snacks` | Público | Lista combos e produtos, com preços em reais. |
| `GET` | `/api/produtos` | Público | Alias em português. |

### Pedidos

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `POST` | `/api/orders` | Bearer | Valida e registra um pedido. |
| `POST` | `/api/pedidos` | Bearer | Alias em português para criar pedido. |
| `GET` | `/api/me/orders` | Bearer | Lista o histórico da conta autenticada. |
| `GET` | `/api/meus-pedidos` | Bearer | Alias em português do histórico. |
| `GET` | `/api/pedidos` | Bearer | Alias do histórico; é `GET`, diferente do `POST` de criação. |
| `GET` | `/api/orders/<order_id>` | Bearer | Retorna um pedido da conta autenticada. |
| `GET` | `/api/pedidos/<order_id>` | Bearer | Alias em português do detalhe do pedido. |

Exemplo de pedido:

```json
{
  "session_id": 1,
  "tickets": {
    "full": 1,
    "half": 1
  },
  "seats": ["A1", "A2"],
  "snacks": {
    "pipoca": 1,
    "refri": 2
  },
  "payment_method": "pix"
}
```

`tickets` aceita `full` e `half`, com no máximo oito ingressos no total.
`seats` deve conter exatamente um assento por ingresso, sem duplicatas.
Quantidades de cada produto devem estar entre 0 e 10. `payment_method` aceita
`pix`, `card` ou `cash`. O backend calcula os totais usando os preços do
catálogo; valores enviados pelo cliente não são fonte de verdade. Um pedido
bem-sucedido retorna `201`; dados inválidos retornam `400`; assento indisponível
retorna `409`; pagamento simulado recusado retorna `402`. Pedidos e assentos
são gravados na mesma transação SQLite.

Quando o cliente criou uma reserva temporária antes do pedido, pode incluir o
`reservation_id` retornado por `POST /api/reservas`. O identificador precisa
pertencer à conta, sessão e assentos informados; pedidos sem esse campo também
são válidos desde que os assentos estejam livres.

Pedidos pertencem à conta que os criou e aos amigos que pagaram uma parte do
grupo. Consultar um pedido de outra conta retorna `404`.

Campos opcionais do pedido:

- `points_to_use`: pontos de fidelidade usados como desconto (1 ponto =
  R$ 0,05). O valor é limitado ao total do pedido; um saldo insuficiente retorna
  `400` (`insufficient_points`).
- `split_participants`: número de pessoas que dividem a conta (de 2 até o
  número de ingressos). O pedido fica com status `awaiting_group` e retorna
  `group.code`, `group.deadline` e as partes em `group.shares`.

A resposta inclui `ticket_qr` (conteúdo do QR Code), `totals.discount_cents`,
`totals.amount_due_cents` e `loyalty` (`points_used`, `points_earned`). Os
status possíveis do pedido são `confirmed`, `awaiting_group`, `used` (entrada
registrada) e `expired` (grupo não concluído a tempo).

### Compra em grupo, fidelidade, ingresso e avaliações

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/grupos/<código>` | Bearer | Resumo do grupo, partes pagas e se a conta pode pagar. |
| `POST` | `/api/grupos/<código>/pagar` | Bearer | Paga a próxima parte pendente (`payment_method`, `payment_simulation`). |
| `GET` | `/api/me/fidelidade` ou `/api/me/loyalty` | Bearer | Saldo, nível, progresso e extrato de pontos. |
| `POST` | `/api/ingressos/validar` | Bearer | Check-in pelo código `CINEMAX:CM-XXXXXXXX` ou `CM-XXXXXXXX`. |
| `GET` | `/api/filmes/<id>/avaliacoes` ou `/api/movies/<id>/reviews` | Público (com Bearer, informa se a conta pode avaliar) | Média, avaliações verificadas e comentários demonstrativos. |
| `POST` | `/api/filmes/<id>/avaliacoes` ou `/api/movies/<id>/reviews` | Bearer | Cria ou atualiza a avaliação (`rating` de 1 a 5, `text` de 3 a 500 caracteres). Retorna `403` para quem não tem ingresso. |

### Pagamentos simulados

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `POST` | `/api/pagamentos` | Bearer | Simula aprovação ou recusa; não cobra valores. |

Exemplo:

```json
{
  "method": "pix",
  "amount_cents": 3200,
  "simulation": "approved"
}
```

`method` aceita `pix`, `card` ou `cash`; `amount_cents` deve ser inteiro não
negativo; `simulation` aceita `approved` ou `refused`. A resposta sempre indica
`"charged": false`. Para simular recusa ao criar pedido, envie
`"payment_simulation": "refused"` no corpo do pedido. Não existe integração
com Mercado Pago, Stripe ou outro provedor.

## Testes e validações

### Backend

Linux/macOS:

```sh
cd backend
./.venv/bin/python -m unittest discover -s tests -v
```

Windows:

```powershell
Set-Location backend
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

Os testes usam um banco SQLite em memória ou temporário e cobrem contratos da
API, autenticação, privacidade de pedidos, reserva de assentos, pagamentos
simulados e persistência após reiniciar a aplicação.

### Frontend

Na pasta `movies/`:

```sh
npm run lint
npm run build
```

Scripts disponíveis em `movies/package.json`:

| Script | Finalidade |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite. |
| `npm run build` | Gera a versão de produção em `movies/dist/`. |
| `npm run preview` | Serve localmente a versão construída. |
| `npm run lint` | Executa ESLint. |

Para verificar a versão de produção localmente, com o backend já iniciado:

```sh
cd movies
npm run build
npm run preview
```

O Vite Preview usa `preview.proxy` para encaminhar `/api` à API local, assim
como o servidor de desenvolvimento.

## Persistência e dados

- O SQLite persiste contas, tokens, reservas temporárias, assentos vendidos e
  pedidos. O arquivo padrão é `backend/cinemax.sqlite3`.
- O diretório do banco é criado automaticamente. O SQLite não precisa de
  migração manual para iniciar o protótipo; o esquema é criado pela API.
- Filmes, cinemas, produtos e sessões são dados de demonstração definidos no
  backend. As sessões são sementes geradas para os próximos 14 dias; não há
  painel nem endpoints para administrá-las.
- Reservas temporárias expiram após 10 minutos. Pedidos e assentos vendidos
  permanecem no banco.
- Em ambientes de teste, o armazenamento usa SQLite em memória, exceto quando
  um caminho de banco é explicitamente configurado.
- Backups devem incluir o arquivo SQLite quando a aplicação estiver parada ou
  usar ferramentas próprias de backup do SQLite.

## Solução de problemas

### Filmes ou dados da API não carregam

Confirme que o backend está em execução e responda ao health check:

```sh
curl http://127.0.0.1:5000/api/health
```

Confirme também que o frontend está em `http://localhost:5173` e que o proxy em
`movies/vite.config.js` aponta para a porta atual do Flask.

### Erro de CORS

Se o frontend estiver em outra origem/porta, adicione a origem completa à lista
`CORS_ORIGINS` no `backend/.env` e reinicie o backend. A origem inclui esquema,
host e porta, por exemplo `http://localhost:5173`.

### Porta já está em uso

Altere `PORT` para a API. Para o Vite, use `npm run dev -- --port 5174` e
confirme que o proxy do Vite continua apontando para a porta correta da API.
Se o frontend chamar a API diretamente (sem proxy), inclua também
`http://localhost:5174` em `CORS_ORIGINS`.

### Erro de permissão ou banco bloqueado

Confirme que o usuário que iniciou o backend pode gravar na pasta definida em
`DATABASE_PATH`. Não abra o arquivo SQLite por um processo que esteja
modificando seus dados sem usar um cliente compatível com SQLite.

### Token expirado ou inválido

Entre novamente para obter um token novo. O token é mantido na sessão atual do
navegador; sair revoga-o no servidor.

## Escopo atual

Este repositório é uma base acadêmica/prototípica, não um sistema de bilheteria
pronto para produção. Pagamentos, catálogo e programação são demonstrativos.
Uma implantação real exige, entre outros itens, provedor de pagamentos,
configuração segura de produção, monitoramento, política de retenção e
administração de catálogo e sessões.
