process.env.NODE_ENV = "test";
process.env.JWT_SECRET = require("node:crypto").randomBytes(32).toString("hex");

const request = require("supertest");
const app = require("../src/app");
const { sequelize } = require("../src/models");

let token;

beforeAll(async () => {
  await sequelize.sync({ force: true });
  const conta = { nome: "Leitor", email: "leitor@example.invalid", senha: "senha-de-teste" };
  const registro = await request(app).post("/auth/registro").send({ ...conta, administrador: true });
  expect(registro.status).toBe(201);
  const login = await request(app).post("/auth/login").send(conta);
  expect(login.status).toBe(200);
  token = login.body.token;
});

afterAll(() => sequelize.close());

test.each(["/arcos", "/personagens", "/nen"])("leitor pode consultar %s", async (rota) => {
  await request(app).get(rota).set("Authorization", `Bearer ${token}`).expect(200);
});

test.each(["/arcos", "/personagens", "/nen/secoes"])("leitor recebe 403 ao criar, alterar ou remover em %s", async (rota) => {
  const cabecalho = `Bearer ${token}`;
  await request(app).post(rota).set("Authorization", cabecalho).send({}).expect(403);
  await request(app).put(`${rota}/1`).set("Authorization", cabecalho).send({}).expect(403);
  await request(app).delete(`${rota}/1`).set("Authorization", cabecalho).expect(403);
});
