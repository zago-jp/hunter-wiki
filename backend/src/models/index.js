const sequelize = require("../config/database");
const Arco = require("./Arco");
const Usuario = require("./Usuario");
const Personagem = require("./Personagem");
const SecaoNen = require("./SecaoNen");

module.exports = {
  sequelize,
  Arco,
  Usuario,
  Personagem,
  SecaoNen
};