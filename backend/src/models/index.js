const sequelize = require("../config/database");
const Arco = require("./Arco");
const Usuario = require("./Usuario");
const Personagem = require("./Personagem");
const SecaoNen = require("./SecaoNen");

const Administrador = require("./Administrador");

module.exports = {
  Administrador,
  sequelize,
  Arco,
  Usuario,
  Personagem,
  SecaoNen
};