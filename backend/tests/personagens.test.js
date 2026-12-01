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
    .send({ nome: "Teste Personagens", email: "personagens@teste.com", senha: "123456" });

  await Administrador.create({ usuarioId: cadastro.body.id });

  const login = await request(app)
    .post("/auth/login")
    .send({ email: "personagens@teste.com", senha: "123456" });

  token = login.body.token;
});

afterAll(async () => {
  await sequelize.close();
});

describe("Rotas de Personagens", () => {
  test("não deve listar personagens sem token", async () => {
    const resposta = await request(app).get("/personagens");
    expect(resposta.statusCode).toBe(401);
  });

  test("deve criar um novo personagem com token válido", async () => {
    const resposta = await request(app)
      .post("/personagens")
      .set("Authorization", `Bearer ${token}`)
      .send({
        nome: "Personagem de Teste",
        descricaoCompleta: "Descrição completa de teste",
        imagem: "teste.jpg",
        ordem: 1,
        grupo: "Protagonistas"
      });

    expect(resposta.statusCode).toBe(201);
    expect(resposta.body.nome).toBe("Personagem de Teste");
  });

  test("deve rejeitar criação sem nome ou descrição completa", async () => {
    const resposta = await request(app)
      .post("/personagens")
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "Só o nome" });

    expect(resposta.statusCode).toBe(400);
  });

  test("deve listar personagens com token válido", async () => {
    const resposta = await request(app)
      .get("/personagens")
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.statusCode).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
    expect(resposta.body.length).toBeGreaterThan(0);
  });

  test("deve atualizar um personagem existente", async () => {
    const criado = await request(app)
      .post("/personagens")
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "Original", descricaoCompleta: "Original", imagem: "", ordem: 2 });

    const resposta = await request(app)
      .put(`/personagens/${criado.body.dbId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "Atualizado", descricaoCompleta: "Atualizado", imagem: "", ordem: 2 });

    expect(resposta.statusCode).toBe(200);
    expect(resposta.body.nome).toBe("Atualizado");
  });

  test("deve remover um personagem existente", async () => {
    const criado = await request(app)
      .post("/personagens")
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "Para remover", descricaoCompleta: "X", imagem: "", ordem: 3 });

    const resposta = await request(app)
      .delete(`/personagens/${criado.body.dbId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.statusCode).toBe(204);
  });

  test("deve retornar 404 ao buscar personagem inexistente", async () => {
    const resposta = await request(app)
      .get("/personagens/99999")
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.statusCode).toBe(404);
  });
});
