require("dotenv").config();
const { sequelize } = require("../models");
const seedArcos = require("./seedArcos");
const seedPersonagens = require("./seedPersonagens");
const seedNen = require("./seedNen");

async function seedTudo() {
  try {
    await sequelize.sync();
    await seedArcos();
    await seedPersonagens();
    await seedNen();
    console.log("Seed completo: banco de dados populado com sucesso.");
    process.exit(0);
  } catch (erro) {
    console.error("Erro ao rodar o seed:", erro);
    process.exit(1);
  }
}

seedTudo();
