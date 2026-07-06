const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Arco = sequelize.define("Arco", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  slug: {
    // Identificador textual original do JSON (ex.: "hunter-exam"), usado pelo
    // front-end nas URLs e pelos JSONs de personagens/nen para referenciar o arco.
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  descricao: {
    type: DataTypes.TEXT,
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
  nomeOriginal: {
    type: DataTypes.STRING,
    allowNull: true
  },
  descricaoCurta: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  episodios: {
    type: DataTypes.STRING,
    allowNull: true
  },
  nivelImportancia: {
    type: DataTypes.STRING,
    allowNull: true
  },
  objetivoNarrativo: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  impactoNaHistoria: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  ganchoProximoArco: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  conteudoNarrativo: {
    // Guarda historia_detalhada, temas, locais, participantes, aliados,
    // inimigos, eventos_principais, conflitos e evolucao_personagens (listas aninhadas).
    type: DataTypes.TEXT,
    allowNull: true
  }
});

module.exports = Arco;