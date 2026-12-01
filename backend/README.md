# Hunter Wiki — API (Back-end)

API REST que serve os dados da enciclopédia Hunter x Hunter (arcos, personagens e
guia de Nen) para o front-end, com autenticação por JWT e persistência 100% em
banco de dados (SQLite via Sequelize). **Nenhuma rota lê arquivo `.json` em tempo
de execução** — os JSONs em `data/` são usados apenas uma vez, como fonte para o
script de seed que popula o banco.

Este back-end é totalmente desacoplado do front-end: ele não renderiza HTML, apenas
expõe endpoints JSON. Qualquer cliente HTTP (o front-end deste projeto, Postman,
outro app etc.) pode consumi-lo.

## 1. Tecnologias

- Node.js + Express 5
- Sequelize + SQLite (arquivo local `database.sqlite`, ou banco em memória nos testes)
- JSON Web Token (`jsonwebtoken`) para autenticação
- bcryptjs para hash de senha
- Jest + Supertest para testes automatizados

## 2. Entidades no banco de dados

| Entidade     | Tabela        | Título          | Conteúdo               | Imagem   | Ordenação |
|--------------|---------------|-------------------|---------------------------|----------|-----------|
| `Arco`       | `Arcos`       | `titulo`          | `descricao`                | `imagem` | `ordem`   |
| `Personagem` | `Personagems` | `nome`            | `descricaoCompleta`         | `imagem` | `ordem`   |
| `SecaoNen`   | `SecaoNens`   | `titulo`          | `conteudo` (JSON)           | `imagem` | `ordem`   |
| `Usuario`    | `Usuarios`    | —                 | —                            | —        | —         |

Todas as três entidades de conteúdo (`Arco`, `Personagem`, `SecaoNen`) têm CRUD
completo (criar, listar, buscar, atualizar, remover) via API e contêm os campos
obrigatórios do trabalho: título, conteúdo/texto, imagem e ordenação.

Cada uma guarda, além das colunas "genéricas" acima, os dados ricos e aninhados
específicos do domínio (ex.: aparência, técnicas, relações de um personagem) em
uma coluna extra de texto (JSON serializado). O controller correspondente
recompõe esse JSON no formato que o front-end já sabia consumir, então nenhuma
página teve que ser reescrita.

`SecaoNen` representa cada bloco do guia de Nen (introdução, aura, técnicas
básicas, técnicas avançadas, tipos, condições e restrições, exemplos, glossário)
como uma linha independente, editável separadamente. A rota autenticada `GET /nen`
agrega todas as seções de volta em um único objeto (mesmo formato do antigo
`data/nem.json`) para a página `nem.html` continuar funcionando sem alterações.

## 3. Estrutura do projeto

```
backend/
├── server.js                # ponto de entrada: sobe o banco e o servidor HTTP
├── data/                    # JSONs de referência, usados APENAS pelo seed
├── src/
│   ├── app.js                # configuração do Express (middlewares e rotas)
│   ├── config/database.js    # conexão Sequelize
│   ├── models/                # Arco, Personagem, SecaoNen, Usuario
│   ├── controllers/           # regras de negócio das rotas
│   ├── middlewares/authMiddleware.js  # validação do token JWT
│   ├── routes/                # definição das rotas HTTP
│   └── seed/                   # scripts que populam o banco a partir de data/*.json
│       ├── seedArcos.js
│       ├── seedPersonagens.js
│       ├── seedNen.js
│       └── index.js            # roda os três seeds em sequência
└── tests/                    # suíte de testes (Jest + Supertest)
```

## 4. Pré-requisitos

- Node.js 24
- npm

## 5. Instalação

```bash
cd backend
npm ci
```

## 6. Configuração do ambiente

Copie o arquivo de exemplo e ajuste os valores se necessário:

```bash
cp .env.example .env
```

No PowerShell, use `Copy-Item .env.example .env`. Defina um `JWT_SECRET` aleatório exclusivo no arquivo local.

Variáveis disponíveis:

| Variável     | Descrição                                              | Padrão               |
|--------------|----------------------------------------------------------|-----------------------|
| `PORT`       | Porta HTTP do servidor                                   | `3000`                |
| `JWT_SECRET` | Segredo usado para assinar/validar os tokens JWT          | *(defina o seu)*      |
| `DB_STORAGE` | Caminho do arquivo SQLite (ignorado em `NODE_ENV=test`)   | `./database.sqlite`   |

## 7. Populando o banco (seed)

```bash
npm run seed
```

Isso roda `src/seed/index.js`, que sincroniza o schema e chama, em sequência,
`seedArcos`, `seedPersonagens` e `seedNen` — populando as três entidades a
partir dos arquivos em `data/`. O comando é idempotente (usa `findOrCreate`
pela chave `slug`), então pode ser executado mais de uma vez sem duplicar
registros.

Também é possível rodar cada seed individualmente, se só um dos conjuntos de
dados for necessário:

```bash
node src/seed/seedArcos.js
node src/seed/seedPersonagens.js
node src/seed/seedNen.js
```

## 8. Executando o servidor

```bash
npm start        # produção (node server.js)
npm run dev       # desenvolvimento, com reinício automático (nodemon)
```

O servidor sobe em `http://localhost:3000` (ou na porta definida em `PORT`).
Rode o seed (passo 7) antes, ou a API responderá listas vazias.

## 9. Executando os testes

```bash
npm test -- --runInBand
```

Os testes usam `NODE_ENV=test`, o que faz o Sequelize usar um banco SQLite em
memória (isolado do `database.sqlite` real) e recriam o schema a cada execução
— não é necessário rodar o seed antes de testar. Cobrem:

- **`tests/banco-existente.test.js`** — criação da tabela de permissões sem perder a conta preexistente.
- **`tests/permissoes.test.js`** — leituras e bloqueio de escrita para contas comuns.
- **`tests/auth.test.js`** — registro de usuário, bloqueio de e-mail duplicado,
  login com credenciais corretas/incorretas.
- **`tests/arcos.test.js`** — CRUD completo de arcos e bloqueio de acesso sem token.
- **`tests/personagens.test.js`** — CRUD completo de personagens e bloqueio de acesso sem token.
- **`tests/nen.test.js`** — CRUD completo das seções de Nen, agregação em `/nen` e bloqueio de acesso sem token.

## 10. Autenticação

As consultas de conteúdo exigem JWT. Para criar, editar e remover conteúdo, o usuário também precisa constar na tabela de administradores. O registro cria uma conta comum, e a API responde `403` às tentativas de escrita dessa conta. Para promover uma conta existente, execute `npm run admin -- seu-email@example.org` em `backend/`, usando o e-mail cadastrado. Ao iniciar, o Sequelize cria a tabela de permissões também em bancos existentes.

Todas as rotas, exceto `/`, `/auth/login` e `/auth/registro`, exigem um token JWT
válido enviado no cabeçalho:

```
Authorization: Bearer <token>
```

O token é obtido no login e expira em 1 hora. Requisições sem token, com token mal
formatado ou expirado recebem `401 Unauthorized`.

## 11. Mapeamento dos Endpoints

### Autenticação (`/auth`) — públicas

| Método | Rota             | Descrição                          | Corpo (JSON)                              | Respostas                       |
|--------|------------------|-------------------------------------|--------------------------------------------|----------------------------------|
| POST   | `/auth/registro` | Cria um novo usuário                 | `{ "nome", "email", "senha" }`             | `201` criado · `400` · `409` e-mail já existe |
| POST   | `/auth/login`    | Autentica e retorna o token JWT      | `{ "email", "senha" }`                     | `200` `{ "token" }` · `400` · `401` credenciais inválidas |

### Arcos (`/arcos`) — protegidas (JWT)

| Método | Rota          | Descrição                              | Corpo (JSON)                                                     | Respostas                    |
|--------|---------------|------------------------------------------|----------------------------------------------------------------------|--------------------------------|
| GET    | `/arcos`      | Lista todos os arcos, ordenados por `ordem` |  —                                                                   | `200`                          |
| GET    | `/arcos/:id`  | Busca um arco por id numérico ou slug     |  —                                                                   | `200` · `404`                  |
| POST   | `/arcos`      | Cria um novo arco                         | `{ "titulo", "descricao", "imagem", "ordem", "slug"? }`               | `201` · `400` campos obrigatórios ausentes |
| PUT    | `/arcos/:id`  | Atualiza um arco existente (aceita atualização parcial) | `{ "titulo"?, "descricao"?, "imagem"?, "ordem"?, "slug"? }`  | `200` · `404`                  |
| DELETE | `/arcos/:id`  | Remove um arco                            |  —                                                                   | `204` · `404`                  |

`:id` aceita tanto o id numérico do banco quanto o `slug` nas rotas `GET`; nas
rotas `PUT`/`DELETE` é sempre o id numérico (o mesmo retornado como `id` na
criação ou como `dbId` na listagem).

### Personagens (`/personagens`) — protegidas (JWT)

| Método | Rota                | Descrição                                    | Corpo (JSON)                                                                                     | Respostas                    |
|--------|---------------------|--------------------------------------------------|------------------------------------------------------------------------------------------------------|--------------------------------|
| GET    | `/personagens`      | Lista todos os personagens, ordenados por `ordem`  |  —                                                                                                    | `200`                          |
| GET    | `/personagens/:id`  | Busca um personagem por id numérico ou slug        |  —                                                                                                    | `200` · `404`                  |
| POST   | `/personagens`      | Cria um novo personagem                            | `{ "nome", "descricaoCompleta", "imagem"?, "ordem"?, "grupo"?, "subgrupo"?, "descricaoCurta"?, "slug"?, "dadosComplementares"? }` | `201` · `400` campos obrigatórios ausentes |
| PUT    | `/personagens/:id`  | Atualiza um personagem existente (parcial)         | mesmo formato do POST, todos os campos opcionais                                                       | `200` · `404`                  |
| DELETE | `/personagens/:id`  | Remove um personagem                               |  —                                                                                                    | `204` · `404`                  |

`dadosComplementares` guarda os blocos ricos (aparência, personalidade, história,
atributos, nen, técnicas, relações, arcos, etc.). O formulário do painel
administrativo só edita os campos genéricos (nome, descrição, imagem, ordem);
editar `dadosComplementares` é opcional e feito via API/JSON diretamente.

### Nen (`/nen`) — protegida (JWT)

| Método | Rota             | Descrição                                                      | Respostas |
|--------|------------------|--------------------------------------------------------------------|-----------|
| GET    | `/nen`           | Guia completo agregado (mesmo formato usado por `nem.html`)          | `200`     |
| GET    | `/nen/secoes`     | Lista "crua" das seções, para uso administrativo                     | `200`     |
| GET    | `/nen/secoes/:id` | Busca uma seção pelo id numérico                                       | `200` · `404` |
| POST   | `/nen/secoes`     | Cria uma nova seção `{ "slug", "titulo", "imagem"?, "ordem"?, "conteudo" }` | `201` · `400` |
| PUT    | `/nen/secoes/:id` | Atualiza uma seção existente (parcial)                                  | `200` · `404` |
| DELETE | `/nen/secoes/:id` | Remove uma seção                                                        | `204` · `404` |

### Rota de status

| Método | Rota | Descrição                | Respostas |
|--------|------|-----------------------------|-----------|
| GET    | `/`  | Verifica se a API está no ar | `200 { "mensagem": "API Hunter Wiki rodando." }` |

## 12. CORS

O CORS está liberado (`cors()` sem restrição de origem) para permitir que o
front-end, servido a partir de outra origem/porta (ex.: Live Server, `npx serve`,
etc.), consuma a API livremente durante o desenvolvimento. Para produção,
recomenda-se restringir `origin` à URL real do front-end.
