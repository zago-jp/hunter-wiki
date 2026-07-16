const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

// O guia de Nen é dividido em seções (introdução, aura, técnicas básicas,
// técnicas avançadas, tipos, condições e restrições, exemplos, glossário).
// Cada seção vira uma linha no banco, com os mesmos campos genéricos exigidos
// pelo trabalho (título, conteúdo, imagem, ordenação), permitindo que cada
// bloco do guia seja criado/editado/removido de forma independente pela API.
const SecaoNen = sequelize.define("SecaoNen", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  slug: {
    // Chave estável da seção (ex.: "introducao", "aura", "glossario"),
    // usada para reconstruir o formato original consumido pelo front-end.
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  imagem: {
    type: DataTypes.STRING,
    allowNull: true
  },
  ordem: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  conteudo: {
    // Corpo da seção (objeto ou lista, dependendo da seção), guardado como JSON.
    type: DataTypes.TEXT,
    allowNull: false
  }
});

module.exports = SecaoNen;
