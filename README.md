# Hunter x Hunter Wiki — Backend (API)

API do trabalho prático de Integração Front-end e Back-end. Fornece
autenticação JWT e um CRUD completo para a entidade **Arco**, além de rotas
somente-leitura para **Personagens** e **Nen** (espelhando arquivos JSON do
servidor).

## Sumário

- [Estrutura do projeto](#estrutura-do-projeto)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração do SQLite (.env)](#configuração-do-sqlite-env)
- [Executando o servidor](#executando-o-servidor)
- [Rodando os testes automatizados](#rodando-os-testes-automatizados)
- [Autenticação (JWT)](#autenticação-jwt)
- [Endpoints da API](#endpoints-da-api)
- [Como testar cada endpoint (com foco em PUT e DELETE)](#como-testar-cada-endpoint-com-foco-em-put-e-delete)
- [Erros comuns](#erros-comuns)

---

## Estrutura do projeto

```
backend/
├── .env                     # variáveis de ambiente (porta, segredo JWT, caminho do banco)
├── server.js                # ponto de entrada (sobe o Express)
├── package.json
├── data/                    # JSONs lidos pelas rotas somente-leitura
│   ├── arco.json            # usado só pelo seed, para popular o banco
│   ├── personagens.json     # servido direto por GET /personagens
│   └── nem.json             # servido direto por GET /nen
├── src/
│   ├── app.js                # configuração do Express (middlewares e rotas)
│   ├── config/database.js    # conexão Sequelize + SQLite
│   ├── models/                # Arco.js, Usuario.js, index.js
│   ├── controllers/           # arcoController.js, authController.js
│   ├── middlewares/            # authMiddleware.js (validação do JWT)
│   ├── routes/                  # arcoRoutes, authRoutes, personagensRoutes, nenRoutes
│   └── seed/seedArcos.js         # popula a tabela Arcos a partir de data/arco.json
└── tests/
    ├── auth.test.js
    └── arcos.test.js
```

## Pré-requisitos

- **Node.js 18+** e **npm**
- Um cliente HTTP para os testes manuais: `curl` (já vem no Windows 10/11),
  ou Postman/Insomnia/Thunder Client, se preferir interface gráfica

## Instalação

```bash
cd backend
npm install
```

Isso instala Express, Sequelize, sqlite3, bcryptjs, jsonwebtoken, cors, dotenv
e, como dependência de desenvolvimento, Jest, Supertest e Nodemon.

## Configuração do SQLite (.env)

O banco é um arquivo SQLite local, configurado via variáveis de ambiente no
arquivo `.env` na raiz de `backend/`:

```env
PORT=3000
JWT_SECRET=uma_frase_secreta_bem_grande_aqui
DB_STORAGE=./database.sqlite
```

| Variável     | Para que serve                                                        |
|--------------|-------------------------------------------------------------------------|
| `PORT`       | Porta em que o Express sobe (`http://localhost:PORT`)                  |
| `JWT_SECRET` | Chave usada para assinar/validar os tokens JWT — troque por algo próprio em produção |
| `DB_STORAGE` | Caminho do arquivo `.sqlite` que o Sequelize cria/usa                   |

`src/config/database.js` lê `DB_STORAGE` e inicializa o Sequelize com
`dialect: "sqlite"`. Não é necessário instalar ou rodar nenhum servidor de
banco separado — o SQLite é um arquivo, criado automaticamente na primeira
execução.

**Importante:** o schema da tabela `Arcos` inclui uma coluna `slug` (o id
textual original, tipo `hunter-exam`, usado pelo front-end nas URLs). Se você
tiver um `database.sqlite` de uma versão anterior sem essa coluna, apague o
arquivo antes de continuar:

```bash
# Windows
del database.sqlite

# Linux/Mac
rm database.sqlite
```

O Sequelize recria as tabelas do zero na próxima vez que o servidor (ou os
testes) rodar.

## Executando o servidor

1. Popule a tabela `Arcos` a partir de `data/arco.json`:

   ```bash
   node src/seed/seedArcos.js
   ```

   Saída esperada: `Seed concluído: 7 arcos processados.`
   (Pode rodar de novo sem duplicar — usa `findOrCreate` pelo `slug`.)

2. Suba o servidor:

   ```bash
   npm start
   # ou, com reinício automático a cada mudança de arquivo:
   npm run dev
   ```

   Saída esperada: `Servidor rodando em http://localhost:3000`

## Rodando os testes automatizados

```bash
npm test
```

Executa a suíte Jest + Supertest:

- **`tests/auth.test.js`** — registro de usuário, login com credenciais
  corretas e incorretas.
- **`tests/arcos.test.js`** — CRUD de arcos e bloqueio de rotas sem token
  válido.

Os testes usam a aplicação Express diretamente (sem precisar do `npm start`
rodando) e não interferem no `database.sqlite` de desenvolvimento se você
configurar um banco de teste separado; do jeito que está agora, eles rodam
contra o mesmo banco definido em `DB_STORAGE`.

## Autenticação (JWT)

1. **Registro:** `POST /auth/registro` com `nome`, `email`, `senha`. A senha
   é armazenada com hash (`bcryptjs`), nunca em texto puro.
2. **Login:** `POST /auth/login` com `email` e `senha`. Se as credenciais
   forem válidas, a API retorna `{ "token": "..." }`. O token é assinado com
   `JWT_SECRET` e expira em **1 hora**.
3. **Rotas protegidas:** todas as rotas de `/arcos`, `/personagens` e `/nen`
   passam pelo `authMiddleware`, que exige o header:

   ```
   Authorization: Bearer <token>
   ```

   - Sem header → `401 { "erro": "Token não fornecido." }`
   - Header sem o prefixo `Bearer` → `401 { "erro": "Token mal formatado." }`
   - Token inválido/expirado → `401 { "erro": "Token inválido ou expirado." }`

`/auth/registro` e `/auth/login` são as **únicas** rotas públicas (sem
necessidade de token).

## Endpoints da API

### Autenticação

| Método | Rota             | Body                              | Resposta                        |
|--------|------------------|------------------------------------|----------------------------------|
| POST   | `/auth/registro` | `{ "nome", "email", "senha" }`     | `201` com `{ id, nome, email }`  |
| POST   | `/auth/login`    | `{ "email", "senha" }`             | `200` com `{ token }`           |

### Arcos (CRUD completo, protegido)

| Método | Rota          | Body                                                | Resposta                      |
|--------|---------------|-------------------------------------------------------|---------------------------------|
| GET    | `/arcos`      | —                                                     | `200` — array de arcos          |
| GET    | `/arcos/:id`  | —  (`:id` pode ser o slug, ex. `hunter-exam`, ou o id numérico do banco) | `200` ou `404` |
| POST   | `/arcos`      | `{ "titulo", "descricao", "imagem", "ordem" }`         | `201` com o arco criado         |
| PUT    | `/arcos/:id`  | `{ "titulo", "descricao", "imagem", "ordem" }`         | `200` com o arco atualizado, ou `404` |
| DELETE | `/arcos/:id`  | —                                                     | `204` (sem corpo), ou `404`     |

> `:id` em **PUT/DELETE** é sempre o **id numérico** do banco (o que veio no
> campo `dbId` ou `id` da resposta de `POST /arcos`) — a busca por slug só
> vale para `GET /arcos/:id`.

Campos obrigatórios do enunciado: `titulo`, `descricao`, `imagem`, `ordem`.
A tabela também guarda campos extras (`slug`, `nomeOriginal`,
`descricaoCurta`, `episodios`, `nivelImportancia`, `objetivoNarrativo`,
`impactoNaHistoria`, `ganchoProximoArco`, `conteudoNarrativo`), preenchidos
pelo seed a partir do JSON original.

### Personagens e Nen (somente leitura, protegido, sem tabela própria)

| Método | Rota            | Descrição                                             |
|--------|-----------------|--------------------------------------------------------|
| GET    | `/personagens`  | Lê `data/personagens.json` no servidor e devolve como JSON |
| GET    | `/nen`          | Lê `data/nem.json` no servidor e devolve como JSON      |

---

## Como testar cada endpoint (com foco em PUT e DELETE)

Os exemplos usam `curl`. No **Windows (cmd.exe)**, aspas duplas dentro do
JSON precisam ser escapadas com `\"`, como abaixo. Se você usa **PowerShell**,
troque as aspas externas por aspas simples `'...'` e as internas por `"`.

### 0. Sem token → deve dar 401

```bash
curl http://localhost:3000/arcos
```

### 1. Criar usuário e logar

```bash
curl -X POST http://localhost:3000/auth/registro ^
  -H "Content-Type: application/json" ^
  -d "{\"nome\":\"Teste\",\"email\":\"teste@teste.com\",\"senha\":\"123456\"}"
```

```bash
curl -X POST http://localhost:3000/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"teste@teste.com\",\"senha\":\"123456\"}"
```

Copie o valor de `token` da resposta — ele será usado em `TOKEN` nos comandos
abaixo. Para facilitar, salve numa variável (cmd.exe):

```bash
set TOKEN=cole_o_token_aqui
```

### 2. GET /arcos (listar)

```bash
curl http://localhost:3000/arcos -H "Authorization: Bearer %TOKEN%"
```

Deve retornar os 7 arcos do seed.

### 3. GET /arcos/:id (buscar um, por slug)

```bash
curl http://localhost:3000/arcos/hunter-exam -H "Authorization: Bearer %TOKEN%"
```

### 4. POST /arcos (criar)

```bash
curl -X POST http://localhost:3000/arcos ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer %TOKEN%" ^
  -d "{\"titulo\":\"Arco de Teste\",\"descricao\":\"Descricao de teste\",\"imagem\":\"teste.jpg\",\"ordem\":99}"
```

**Anote o `id` numérico retornado na resposta** (ex.: `"id": 8`) — é ele que
você vai usar no PUT e no DELETE a seguir.

### 5. PUT /arcos/:id (atualizar) — passo a passo

```bash
curl -X PUT http://localhost:3000/arcos/8 ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer %TOKEN%" ^
  -d "{\"titulo\":\"Arco de Teste Atualizado\",\"descricao\":\"Nova descricao\",\"imagem\":\"teste-novo.jpg\",\"ordem\":100}"
```

(troque `8` pelo id que você anotou no passo 4)

Confira que a mudança foi salva:

```bash
curl http://localhost:3000/arcos/8 -H "Authorization: Bearer %TOKEN%"
```

O `titulo`/`nome`, `descricao`/`descricao_completa`, `imagem` e `ordem`
devem refletir os novos valores.

**Casos de erro para testar:**

- PUT em um id que não existe → deve retornar `404`:

  ```bash
  curl -X PUT http://localhost:3000/arcos/99999 ^
    -H "Content-Type: application/json" ^
    -H "Authorization: Bearer %TOKEN%" ^
    -d "{\"titulo\":\"X\",\"descricao\":\"Y\",\"imagem\":\"z.jpg\",\"ordem\":1}"
  ```

- PUT sem token → deve retornar `401`:

  ```bash
  curl -X PUT http://localhost:3000/arcos/8 ^
    -H "Content-Type: application/json" ^
    -d "{\"titulo\":\"X\",\"descricao\":\"Y\",\"imagem\":\"z.jpg\",\"ordem\":1}"
  ```

### 6. DELETE /arcos/:id (remover) — passo a passo

```bash
curl -X DELETE http://localhost:3000/arcos/8 -H "Authorization: Bearer %TOKEN%"
```

Resposta esperada: **sem corpo**, status `204`. Com `curl` puro você não vê o
status por padrão; para conferir, use `-i` (mostra os headers da resposta):

```bash
curl -i -X DELETE http://localhost:3000/arcos/8 -H "Authorization: Bearer %TOKEN%"
```

Procure por `HTTP/1.1 204 No Content` no topo da resposta.

Confirme que o arco sumiu:

```bash
curl -i http://localhost:3000/arcos/8 -H "Authorization: Bearer %TOKEN%"
```

Deve retornar `HTTP/1.1 404` com `{ "erro": "Arco não encontrado." }`.

**Casos de erro para testar:**

- DELETE de novo no mesmo id (já removido) → `404`.
- DELETE sem token → `401`.

### 7. GET /personagens e GET /nen

```bash
curl http://localhost:3000/personagens -H "Authorization: Bearer %TOKEN%"
curl http://localhost:3000/nen -H "Authorization: Bearer %TOKEN%"
```

Ambos devem devolver o conteúdo dos respectivos JSONs em `data/`.

### 8. Testes automatizados (cobrindo o mesmo fluxo)

Se preferir não repetir tudo manualmente toda vez, `npm test` já cobre
registro/login, GET/POST protegidos e bloqueio sem token. Para adicionar
cobertura de PUT/DELETE nos testes automatizados (caso ainda não tenha),
o padrão em `tests/arcos.test.js` é: logar, guardar o token, criar um arco
de teste, guardar o `id` retornado, e então rodar `PUT` e `DELETE` sobre
esse mesmo `id` dentro do próprio teste — assim cada execução é
independente e não depende de dados fixos no banco.

---

## Erros comuns

| Sintoma                                              | Causa provável                                                        | Solução |
|-------------------------------------------------------|---------------------------------------------------------------------|---------|
| `401 Token não fornecido`                              | Esqueceu o header `Authorization`                                    | Adicione `-H "Authorization: Bearer <token>"` |
| `401 Token inválido ou expirado`                        | Token expirou (1h) ou `JWT_SECRET` mudou depois que o token foi gerado | Faça login de novo |
| `404` em `PUT`/`DELETE` que deveriam existir             | Usou o **slug** em vez do **id numérico**                             | Use o `id` (ou `dbId`) retornado pelo `POST`/`GET` |
| Erro de schema / coluna `slug` não existe                | Banco `.sqlite` antigo, de antes da migração                           | Apague `database.sqlite` e rode o seed de novo |
| `EADDRINUSE` ao rodar `npm start`                        | Já tem um processo usando a porta 3000                                | Feche o processo anterior ou troque `PORT` no `.env` |