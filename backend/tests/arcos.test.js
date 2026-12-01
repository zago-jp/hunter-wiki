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
    .send({ nome: "Teste Arcos", email: "arcos@teste.com", senha: "123456" });

  await Administrador.create({ usuarioId: cadastro.body.id });

  const login = await request(app)
    .post("/auth/login")
    .send({ email: "arcos@teste.com", senha: "123456" });

  token = login.body.token;
});

afterAll(async () => {
  await sequelize.close();
});

describe("Rotas de Arcos", () => {
  test("não deve listar arcos sem token", async () => {
    const resposta = await request(app).get("/arcos");
    expect(resposta.statusCode).toBe(401);
  });

  test("deve criar um novo arco com token válido", async () => {
    const resposta = await request(app)
      .post("/arcos")
      .set("Authorization", `Bearer ${token}`)
      .send({
        titulo: "Arco de Teste",
        descricao: "Descrição de teste",
        imagem: "teste.jpg",
        ordem: 1
      });

    expect(resposta.statusCode).toBe(201);
    expect(resposta.body.titulo).toBe("Arco de Teste");
  });

  test("deve listar arcos com token válido", async () => {
    const resposta = await request(app)
      .get("/arcos")
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.statusCode).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
    expect(resposta.body.length).toBeGreaterThan(0);
  });

  test("deve atualizar um arco existente", async () => {
    const criado = await request(app)
      .post("/arcos")
      .set("Authorization", `Bearer ${token}`)
      .send({ titulo: "Original", descricao: "Original", imagem: "", ordem: 2 });

    const resposta = await request(app)
      .put(`/arcos/${criado.body.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ titulo: "Atualizado", descricao: "Atualizado", imagem: "", ordem: 2 });

    expect(resposta.statusCode).toBe(200);
    expect(resposta.body.titulo).toBe("Atualizado");
  });

  test("deve remover um arco existente", async () => {
    const criado = await request(app)
      .post("/arcos")
      .set("Authorization", `Bearer ${token}`)
      .send({ titulo: "Para remover", descricao: "X", imagem: "", ordem: 3 });

    const resposta = await request(app)
      .delete(`/arcos/${criado.body.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.statusCode).toBe(204);
  });

  test("deve retornar 404 ao buscar arco inexistente", async () => {
    const resposta = await request(app)
      .get("/arcos/99999")
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.statusCode).toBe(404);
  });
});