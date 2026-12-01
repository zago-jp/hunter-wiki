const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const Usuario = require("./Usuario");

// Uma tabela separada preserva as contas dos bancos SQLite já existentes.
module.exports = sequelize.define("Administrador", {
  usuarioId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: { model: Usuario, key: "id" },
    onDelete: "CASCADE"
  }
}, { timestamps: false });
