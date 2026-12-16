# Hunter Wiki

Enciclopédia web de Hunter × Hunter com páginas de arcos, personagens e Nen. A interface em HTML, CSS e JavaScript consome uma API REST em Express. Os dados ficam em SQLite via Sequelize, e o painel de gerenciamento permite cadastrar, editar e remover conteúdo.

[Guia da API](backend/README.md) · [Guia da interface](frontend/README.md) · [Testes no Actions](https://github.com/zago-jp/hunter-wiki/actions/workflows/testes.yml)

![Lista de arcos da wiki em execução](docs/wiki.jpg)

![Painel após o cadastro de um arco de demonstração](docs/painel.jpg)

## Executar localmente

Use Node.js 24 LTS, npm e Python 3 para servir a interface. Em um terminal, a partir da raiz do repositório:

```bash
cd backend
npm ci
cp .env.example .env
export JWT_SECRET=$(node -p "require('node:crypto').randomBytes(32).toString('hex')")
npm run seed
npm start
```

No PowerShell, use `Copy-Item .env.example .env`. No lugar de `export`, execute `$env:JWT_SECRET = node -p "require('node:crypto').randomBytes(32).toString('hex')"` antes de `npm start`. O back-end responde em `http://localhost:3000`. O seed carrega o conteúdo inicial de arcos, personagens e Nen.

Em outro terminal, a partir da raiz:

```bash
python -m http.server 5500 --bind 127.0.0.1 --directory frontend
```

Se seu sistema usar `python3` ou `py -3`, substitua `python` no comando. Abra [localhost:5500](http://localhost:5500), crie uma conta de teste e entre para navegar pela wiki. Para experimentar o CRUD, siga o roteiro abaixo.

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| [`frontend/`](frontend/) | Páginas da wiki, login, painel e cliente HTTP |
| [`backend/src/`](backend/src/) | Rotas, autenticação, modelos Sequelize e seed |
| [`backend/tests/`](backend/tests/) | Testes de integração da API |

## Experimentar o painel local

1. Abra a página de login, cadastre uma conta local e entre. Essa conta já pode consultar os arcos, personagens e o guia de Nen.
2. No terminal, dentro de `backend/`, execute `npm run admin -- seu-email@example.org`, usando o e-mail da conta cadastrada neste banco.
3. Abra **Admin → Arcos**, crie um arco com título e descrição e confira o título na listagem da wiki. Volte ao painel para editar e remover o arco de demonstração.

O registro público cria leitores. A API verifica a permissão no banco a cada escrita. Contas de bancos anteriores continuam como leitoras até a promoção local.

## Testes

Dentro de `backend/`, execute `npm test -- --runInBand`. A suíte usa Jest, Supertest e um banco SQLite em memória. A suíte cobre as permissões de leitura e escrita e a atualização de um banco existente.

| Arquivo | Casos | O que verifica |
| --- | ---: | --- |
| [Autenticação](backend/tests/auth.test.js) | 4 | Cadastro, e-mail duplicado, login e senha incorreta |
| [Arcos](backend/tests/arcos.test.js) | 6 | Acesso autenticado, operações de cadastro e arco inexistente |
| [Personagens](backend/tests/personagens.test.js) | 7 | Acesso, cadastro, consulta, alteração, remoção e validação de campos |
| [Banco existente](backend/tests/banco-existente.test.js) | 1 | Preservação de uma conta ao criar a tabela de permissões |
| [Permissões](backend/tests/permissoes.test.js) | 6 | Leitura por usuários comuns e recusa das três operações de escrita nos três recursos |
| [Nen](backend/tests/nen.test.js) | 8 | Operações sobre as seções, validação de campos e consulta ao guia completo |

Veja o [guia da API](backend/README.md) para o contrato dos endpoints e o [guia da interface](frontend/README.md) para o fluxo das páginas e do painel.

## Contrato HTTP

Envie JSON para `POST /auth/registro` com `nome`, `email` e `senha`. Use o token obtido em `POST /auth/login` no cabeçalho `Authorization: Bearer <token>`. Sem autenticação, as rotas de conteúdo devolvem 401. Uma conta leitora recebe 403 em alterações. Com uma conta promovida, `POST /arcos` aceita `titulo`, `descricao` e campos opcionais como `slug` e `ordem`. Entrada inválida devolve 400 e um valor único repetido devolve 409.

Para restringir acessos por navegador na implantação, configure `CORS_ORIGINS` com as origens permitidas separadas por vírgula.

## Ambiente de demonstração e acesso

O navegador usa frontend/js/config.js → cliente HTTP → rotas Express → verificação do JWT e, nas escritas, do administrador → Sequelize. O cadastro cria um leitor. Uma conta comum pode consultar, mas recebe 403 ao escrever. O retorno 401 encerra a sessão da aba. A credencial permanece acessível ao JavaScript dessa origem enquanto a aba estiver aberta.

Para uma demonstração, configure DB_STORAGE com um caminho novo em diretório temporário antes de iniciar o servidor e de carregar os dados. Use CORS_ORIGINS com a origem exata da interface. Configure SONAR_TOKEN somente no ambiente do scanner. O token anterior deve ser revogado na origem.

No diretório backend, compare npm audit --omit=dev com npm audit para separar pacotes de execução das ferramentas de teste. Para testar a interface, sirva frontend em 127.0.0.1:5500 e execute o cenário browser/login.spec.js com Playwright Test e Chromium conforme o fluxo de CI.
