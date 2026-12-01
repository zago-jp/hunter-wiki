# Hunter Wiki — Front-end

Enciclopédia estática (HTML + CSS + JavaScript puro, sem frameworks/build step)
que consome 100% dos dados através da API do back-end (`../backend`). Não há
nenhum dado mockado ou lido de JSON local no navegador — toda leitura e escrita
(inclusive criação, edição e remoção) passa pelo cliente de API em `js/api.js`.

## 1. Estrutura

```
frontend/
├── index.html         # Home: lista de arcos e personagens
├── arco.html           # Detalhe de um arco
├── personagem.html     # Detalhe de um personagem
├── nem.html             # Guia do sistema de Nen
├── login.html            # Login / criação de conta
├── admin.html             # Painel administrativo: criar/editar/remover conteúdo
└── js/
    ├── api.js            # Cliente HTTP: base URL, token JWT, chamadas à API (leitura E escrita)
    ├── utils.js           # Funções utilitárias de DOM/texto
    ├── main.js            # Lógica da Home
    ├── arco.js            # Lógica da página de arco
    ├── personagem.js       # Lógica da página de personagem
    ├── nem.js               # Lógica da página de Nen
    ├── login.js              # Lógica do formulário de login/registro
    └── admin.js               # Lógica do painel administrativo (CRUD)
```

## 2. Pré-requisitos

- O back-end (pasta `../backend`) rodando em `http://localhost:3000`, com o
  banco populado (`npm run seed`) — veja o [README da API](../backend/README.md).
- Qualquer servidor HTTP estático para servir os arquivos do front-end (não
  funciona por `fetch` em `file://` em todos os navegadores). Algumas opções:

```bash
# Opção 1: extensão "Live Server" do VS Code (clique com o botão direito em index.html)

# Opção 2: pacote serve
npx serve .

# Opção 3: servidor http embutido do Python
python3 -m http.server 5500
```

Depois, acesse a URL indicada pelo servidor (ex.: `http://localhost:5500`).

## 3. Configurando a URL da API

A URL base da API está centralizada em `js/api.js`:

```js
const API_BASE_URL = "http://localhost:3000";
```

Se o back-end rodar em outra porta/host, altere apenas essa constante.

## 4. Fluxo de autenticação

1. O usuário acessa qualquer página protegida (`index.html`, `arco.html`,
   `personagem.html`, `nem.html`, `admin.html`).
2. `HXHApi.exigirAutenticacao()` verifica se existe um token JWT salvo no
   `localStorage` (chave `hxh_token`). Se não houver, redireciona para
   `login.html`.
3. Em `login.html`, o usuário faz login ou cria uma conta
   (`POST /auth/login` / `POST /auth/registro`). O token retornado é salvo no
   `localStorage`.
4. Todas as chamadas seguintes à API enviam automaticamente o cabeçalho
   `Authorization: Bearer <token>`. Se a API responder `401` (token
   ausente/expirado), o front-end limpa o token e volta para `login.html`.
5. Enquanto autenticado, o menu de navegação exibe o link **Admin**.

## 5. De onde vêm os dados (leitura)

| Página             | Dados carregados via API                          |
|---------------------|------------------------------------------------------|
| `index.html`        | `GET /personagens`, `GET /arcos`, `GET /nen`          |
| `arco.html`          | `GET /arcos/:id`, `GET /personagens`                  |
| `personagem.html`    | `GET /personagens`, `GET /arcos`                       |
| `nem.html`             | `GET /nen`, `GET /personagens`                          |

Nenhuma dessas páginas lê arquivos `.json` locais — tudo vem do back-end.

## 6. Painel administrativo (`admin.html`)

Página com três abas — **Arcos**, **Personagens** e **Seções de Nen** — cada
uma com uma tabela (dados atuais) e um formulário de criar/editar. Cobre o
ciclo de vida completo (create/read/update/delete) das três entidades
diretamente pela interface, sem precisar de Postman ou de chamadas manuais à
API:

| Aba              | Rotas usadas                                                                 |
|-------------------|---------------------------------------------------------------------------------|
| Arcos             | `GET/POST /arcos`, `PUT/DELETE /arcos/:id`                                       |
| Personagens       | `GET/POST /personagens`, `PUT/DELETE /personagens/:id`                            |
| Seções de Nen     | `GET /nen/secoes`, `POST /nen/secoes`, `PUT/DELETE /nen/secoes/:id`                 |

Detalhes de uso:

- **Criar**: preencha o formulário (o botão mostra "Criar ...") e envie. Para
  Arcos/Personagens, um slug (usado na URL de detalhe, ex.
  `arco.html?id=meu-slug`) é gerado automaticamente a partir do título/nome.
- **Editar**: clique em "Editar" na linha da tabela — o formulário é
  preenchido e o botão muda para "Salvar alterações". A edição é parcial: só
  os campos exibidos no formulário são alterados; dados aninhados (aparência,
  técnicas, relações etc. de um personagem, por exemplo) são preservados.
- **Remover**: clique em "Remover" na linha da tabela (pede confirmação).
- **Seções de Nen**: o campo "Conteúdo" é um JSON bruto (objeto ou lista,
  dependendo da seção) — o mesmo formato que a página `nem.html` espera para
  aquela seção. Editar o slug de uma seção existente não é recomendado, pois
  `nem.html` usa o slug para montar o guia.

Todas as ações usam as mesmas rotas protegidas por JWT documentadas no
`README.md` do back-end, então qualquer erro de validação (ex.: campo
obrigatório ausente) retornado pela API aparece na mensagem abaixo do
formulário correspondente.
