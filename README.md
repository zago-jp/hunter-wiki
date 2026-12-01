# Hunter Wiki

Enciclopédia web de Hunter × Hunter com páginas de arcos, personagens e Nen. A interface em HTML, CSS e JavaScript consome uma API REST em Express. Os dados ficam em SQLite via Sequelize, e o painel de gerenciamento permite cadastrar, editar e remover conteúdo.

## Executar localmente

Use Node.js 24 LTS, npm e Python 3 para servir a interface. Em um terminal, a partir da raiz do repositório:

```bash
cd backend
npm ci
cp .env.example .env
npm run seed
npm start
```

No PowerShell, use `Copy-Item .env.example .env`. O back-end responde em `http://localhost:3000`. O seed carrega o conteúdo inicial de arcos, personagens e Nen.

Em outro terminal, a partir da raiz:

```bash
python -m http.server 5500 --bind 127.0.0.1 --directory frontend
```

Se seu sistema usar `python3` ou `py -3`, substitua `python` no comando. Abra [localhost:5500](http://localhost:5500), crie uma conta de teste e entre para navegar pela wiki. Para experimentar o CRUD, abra **Admin**, crie um arco de teste e confira se ele aparece na listagem.

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| [`frontend/`](frontend/) | Páginas da wiki, login, painel e cliente HTTP |
| [`backend/src/`](backend/src/) | Rotas, autenticação, modelos Sequelize e seed |
| [`backend/tests/`](backend/tests/) | Testes de integração da API |

As rotas de conteúdo exigem um JWT. Na configuração atual, o painel usa a mesma autenticação dos demais usuários. Use a aplicação em ambiente local de desenvolvimento.

## Testes

Dentro de `backend/`, execute `npm test -- --runInBand`. A suíte usa Jest, Supertest e um banco SQLite em memória. Ela cobre cadastro e login, acesso com e sem token e o CRUD de arcos, personagens e seções de Nen.

Veja o [guia da API](backend/README.md) para o contrato dos endpoints e o [guia da interface](frontend/README.md) para o fluxo das páginas e do painel.
