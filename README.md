# Hunter x Hunter Wiki — Integração Front-end e Back-end

Projeto do trabalho prático de Integração Front-end e Back-end. A antiga
enciclopédia estática (HTML + JSON local) agora é servida por uma API
própria, com autenticação JWT e persistência em banco de dados.

## Estrutura do repositório

```
.
├── backend/          API (Node + Express + Sequelize + SQLite)
└── hunter-wiki/       Front-end (HTML/CSS/JS puro)
```

## 1. Requisitos

- Node.js 18+ e npm
- Um navegador moderno
- Opcional: VS Code + extensão "Live Server" para servir o front-end

## 2. Instalando e rodando o Back-end

```bash
cd backend
npm install
```

Crie/edite o arquivo `.env` (já incluso com valores de exemplo):

```
PORT=3000
JWT_SECRET=uma_frase_secreta_bem_grande_aqui
DB_STORAGE=./database.sqlite
```

> **Importante:** o schema do Arco mudou (nova coluna `slug`). Se você já tinha
> um `database.sqlite` de uma versão anterior, apague o arquivo antes de
> continuar, para o Sequelize recriar as tabelas do zero.

Popule o banco com os arcos (lidos de `backend/data/arco.json`):

```bash
node src/seed/seedArcos.js
```

Suba o servidor:

```bash
npm start
# ou, em desenvolvimento:
npm run dev
```

A API sobe em `http://localhost:3000`.

### Rodando os testes automatizados

```bash
npm test
```

Cobre: registro/login (`tests/auth.test.js`) e o CRUD de arcos, incluindo
bloqueio de rotas sem token (`tests/arcos.test.js`).

## 3. Rodando o Front-end

O front-end é HTML/CSS/JS estático — não precisa de build. Basta servir a
pasta `hunter-wiki/` com qualquer servidor estático (ex.: extensão Live
Server do VS Code, `npx serve`, etc.) e abrir no navegador.

Ele espera o backend rodando em `http://localhost:3000` (configurável em
`hunter-wiki/js/api.js`, constante `API_BASE_URL`).

Fluxo:

1. Acesse qualquer página → se não houver token salvo, você é redirecionado
   para `login.html`.
2. Crie uma conta ou faça login. O token JWT retornado é salvo no
   `localStorage` do navegador.
3. Todas as páginas (Home, Arco, Nen, Personagem) passam a buscar os dados
   via `fetch` para a API, enviando o header `Authorization: Bearer <token>`.
   **Nenhuma tela lê mais `data/*.json` diretamente pelo navegador.**
4. O botão "Sair" no cabeçalho limpa o token e volta para o login.

## 4. Mapeamento dos endpoints da API

Todas as rotas abaixo (exceto `/auth/*`) exigem o header:

```
Authorization: Bearer <token>
```

### Autenticação

| Método | Rota             | Descrição                              |
|--------|------------------|------------------------------------------|
| POST   | `/auth/registro` | Cria um usuário (`nome`, `email`, `senha`) |
| POST   | `/auth/login`    | Autentica e retorna `{ token }`          |

### Arcos (entidade com CRUD completo no banco)

| Método | Rota          | Descrição                                   |
|--------|---------------|----------------------------------------------|
| GET    | `/arcos`      | Lista todos os arcos (ordenados por `ordem`) |
| GET    | `/arcos/:id`  | Busca um arco por slug (ex. `hunter-exam`) ou id numérico |
| POST   | `/arcos`      | Cria um arco (`titulo`, `descricao`, `imagem`, `ordem`) |
| PUT    | `/arcos/:id`  | Atualiza um arco existente                    |
| DELETE | `/arcos/:id`  | Remove um arco                                |

Campos do banco (tabela `Arcos`): `titulo`, `descricao`, `imagem`, `ordem`
(obrigatórios pelo enunciado) + `slug`, `nomeOriginal`, `descricaoCurta`,
`episodios`, `nivelImportancia`, `objetivoNarrativo`, `impactoNaHistoria`,
`ganchoProximoArco` e `conteudoNarrativo` (JSON com história, temas, locais,
participantes, aliados, inimigos, eventos e conflitos).

O `GET /arcos` e `GET /arcos/:id` devolvem os dados já no formato que o
front-end espera (campos como `nome`, `descricao_completa`,
`historia_detalhada`, etc.), remontados a partir das colunas acima.

### Personagens e Nen (somente leitura, sem tabela própria)

| Método | Rota            | Descrição                                              |
|--------|-----------------|----------------------------------------------------------|
| GET    | `/personagens`  | Lê `backend/data/personagens.json` e devolve como JSON  |
| GET    | `/nen`          | Lê `backend/data/nem.json` e devolve como JSON           |

Essas duas rotas não têm tabela, CRUD ou Sequelize — apenas espelham o JSON
do disco do servidor via uma rota HTTP autenticada. Isso cumpre o requisito
de que o front-end não pode mais consumir arquivo estático diretamente,
mantendo o escopo de banco de dados restrito à entidade Arco, conforme o
enunciado.

## 5. Usuários (entidade obrigatória para JWT)

Tabela `Usuarios`: `nome`, `email` (único), `senha` (hash bcrypt). Criada e
gerenciada pelas rotas `/auth/registro` e `/auth/login`.
