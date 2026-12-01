process.env.NODE_ENV = "test";

const { Usuario, Administrador, sequelize } = require("../src/models");

afterAll(() => sequelize.close());

test("preserva a conta de um banco anterior e mantém seu acesso como leitor", async () => {
  await Usuario.sync();
  const conta = await Usuario.create({
    nome: "Leitor de teste",
    email: "legado@example.invalid",
    senha: "hash-ficticio"
  });

  await sequelize.sync();
  expect((await Usuario.findByPk(conta.id)).email).toBe(conta.email);
  expect(await Administrador.findByPk(conta.id)).toBeNull();
});
