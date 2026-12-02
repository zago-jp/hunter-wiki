process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "segredo_de_teste";

const request = require("supertest");
const app = require("../src/app");
const { sequelize } = require("../src/models");

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe("Autenticação", () => {
  test("deve registrar um novo usuário", async () => {
    const resposta = await request(app)
      .post("/auth/registro")
      .send({ nome: "Fulano", email: "fulano@teste.com", senha: "123456" });

    expect(resposta.statusCode).toBe(201);
    expect(resposta.body).toHaveProperty("id");
    expect(resposta.body.email).toBe("fulano@teste.com");
  });

  test("não deve registrar um usuário com email duplicado", async () => {
    const resposta = await request(app)
      .post("/auth/registro")
      .send({ nome: "Fulano 2", email: "fulano@teste.com", senha: "123456" });

    expect(resposta.statusCode).toBe(409);
  });

  test("deve fazer login com credenciais corretas e retornar um token", async () => {
    const resposta = await request(app)
      .post("/auth/login")
      .send({ email: "fulano@teste.com", senha: "123456" });

    expect(resposta.statusCode).toBe(200);
    expect(resposta.body).toHaveProperty("token");
  });

  test("não deve fazer login com senha incorreta", async () => {
    const resposta = await request(app)
      .post("/auth/login")
      .send({ email: "fulano@teste.com", senha: "senhaerrada" });

    expect(resposta.statusCode).toBe(401);
  });
});
test("rejeita e-mail ou senha de tipo inválido", async () => {
  await request(app).post("/auth/registro")
    .send({ nome: "Teste", email: "endereço inválido", senha: "valida123" }).expect(400);
  await request(app).post("/auth/login")
    .send({ email: "teste@example.invalid", senha: 123 }).expect(400);
});
