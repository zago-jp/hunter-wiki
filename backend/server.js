require("dotenv").config();
const app = require("./src/app");
const { sequelize } = require("./src/models");

const PORT = process.env.PORT || 3000;

async function iniciar() {
  try {
    if (!process.env.JWT_SECRET) throw new Error("Defina JWT_SECRET antes de iniciar a API.");
    await sequelize.authenticate();
    await sequelize.sync();
    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
  } catch (erro) {
    console.error("Erro ao iniciar o servidor:", erro.message);
    process.exitCode = 1;
  }
}

iniciar();