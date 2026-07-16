const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Personagem = sequelize.define("Personagem", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  slug: {
    // Identificador textual original do JSON (ex.: "gon-freecss"), usado pelo
    // front-end nas URLs e pelos demais arquivos para referenciar o personagem.
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  nome: {
    // Campo "Título" exigido pelo trabalho.
    type: DataTypes.STRING,
    allowNull: false
  },
  nomeOriginal: {
    type: DataTypes.STRING,
    allowNull: true
  },
  grupo: {
    type: DataTypes.STRING,
    allowNull: true
  },
  subgrupo: {
    type: DataTypes.STRING,
    allowNull: true
  },
  imagem: {
    // Campo "Imagem" exigido pelo trabalho.
    type: DataTypes.STRING,
    allowNull: true
  },
  ordem: {
    // Campo "Ordenação de apresentação" exigido pelo trabalho.
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  descricaoCurta: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  descricaoCompleta: {
    // Campo "Conteúdo/Texto" exigido pelo trabalho.
    type: DataTypes.TEXT,
    allowNull: false
  },
  dadosComplementares: {
    // Guarda aparencia, personalidade, historia, atributos, nen,
    // tecnicas_basicas, tecnicas_avancadas, relacoes, arcos, habilidades_unicas,
    // transformacoes, conflitos, apelidos, importancia_narrativa, status
    // (estruturas aninhadas que o front-end já sabe renderizar).
    type: DataTypes.TEXT,
    allowNull: true
  }
});

module.exports = Personagem;
