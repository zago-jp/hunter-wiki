process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "segredo_de_teste";

const request = require("supertest");
const app = require("../src/app");
const { sequelize, Administrador } = require("../src/models");

let token;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  const cadastro = await request(app)
    .post("/auth/registro")
    .send({ nome: "Teste Nen", email: "nen@teste.com", senha: "123456" });

  await Administrador.create({ usuarioId: cadastro.body.id });

  const login = await request(app)
    .post("/auth/login")
    .send({ email: "nen@teste.com", senha: "123456" });

  token = login.body.token;
});

afterAll(async () => {
  await sequelize.close();
});

describe("Rotas de Nen", () => {
  test("não deve listar seções sem token", async () => {
    const resposta = await request(app).get("/nen/secoes");
    expect(resposta.statusCode).toBe(401);
  });

  test("deve criar uma nova seção com token válido", async () => {
    const resposta = await request(app)
      .post("/nen/secoes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        slug: "introducao",
        titulo: "Introdução",
        ordem: 1,
        conteudo: { descricao: "Nen é a técnica que permite controlar a aura." }
      });

    expect(resposta.statusCode).toBe(201);
    expect(resposta.body.titulo).toBe("Introdução");
    expect(resposta.body.conteudo.descricao).toBe("Nen é a técnica que permite controlar a aura.");
  });

  test("deve rejeitar criação sem slug, título ou conteúdo", async () => {
    const resposta = await request(app)
      .post("/nen/secoes")
      .set("Authorization", `Bearer ${token}`)
      .send({ titulo: "Sem slug" });

    expect(resposta.statusCode).toBe(400);
  });

  test("deve listar seções com token válido", async () => {
    const resposta = await request(app)
      .get("/nen/secoes")
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.statusCode).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
    expect(resposta.body.length).toBeGreaterThan(0);
  });

  test("deve retornar o guia agregado em /nen", async () => {
    const resposta = await request(app)
      .get("/nen")
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.statusCode).toBe(200);
    expect(resposta.body).toHaveProperty("introducao");
  });

  test("deve atualizar uma seção existente", async () => {
    const criada = await request(app)
      .post("/nen/secoes")
      .set("Authorization", `Bearer ${token}`)
      .send({ slug: "aura", titulo: "Aura", ordem: 2, conteudo: { descricao: "original" } });

    const resposta = await request(app)
      .put(`/nen/secoes/${criada.body.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ titulo: "Aura Atualizada", conteudo: { descricao: "atualizado" } });

    expect(resposta.statusCode).toBe(200);
    expect(resposta.body.titulo).toBe("Aura Atualizada");
    expect(resposta.body.conteudo.descricao).toBe("atualizado");
  });

  test("deve remover uma seção existente", async () => {
    const criada = await request(app)
      .post("/nen/secoes")
      .set("Authorization", `Bearer ${token}`)
      .send({ slug: "glossario", titulo: "Glossário", ordem: 8, conteudo: [] });

    const resposta = await request(app)
      .delete(`/nen/secoes/${criada.body.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.statusCode).toBe(204);
  });

  test("deve retornar 404 ao buscar seção inexistente", async () => {
    const resposta = await request(app)
      .get("/nen/secoes/99999")
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.statusCode).toBe(404);
  });
});

test("rejeita ordem e conteúdo inválidos e devolve 409 para slug repetido", async () => {
  const rota = "/nen/secoes";
  const dados = { slug: "secao-teste", titulo: "Seção", ordem: 0, conteudo: [] };
  const post = (body) => request(app).post(rota).set("Authorization", `Bearer ${token}`).send(body);
  await post({ ...dados, ordem: 1.5 }).expect(400);
  await post({ ...dados, conteudo: "JSON incompleto" }).expect(400);
  await post(dados).expect(201);
  await post(dados).expect(409);
});
