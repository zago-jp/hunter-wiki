require("dotenv").config();
const path = require("path");
const fs = require("fs");
const { SecaoNen } = require("../models");

// Mapeia cada chave do antigo data/nem.json para um título de exibição e uma
// ordem padrão, já que só "introducao" trazia um título próprio no JSON.
const SECOES = [
  { slug: "introducao", titulo: "Introdução", ordem: 1 },
  { slug: "aura", titulo: "Aura", ordem: 2 },
  { slug: "tecnicas_basicas", titulo: "Técnicas Básicas", ordem: 3 },
  { slug: "tecnicas_avancadas", titulo: "Técnicas Avançadas", ordem: 4 },
  { slug: "tipos", titulo: "Tipos de Nen", ordem: 5 },
  { slug: "condicoes_e_restricoes", titulo: "Condições e Restrições", ordem: 6 },
  { slug: "exemplos", titulo: "Exemplos", ordem: 7 },
  { slug: "glossario", titulo: "Glossário", ordem: 8 }
];

async function seedNen() {
  const caminhoJson = path.join(__dirname, "..", "..", "data", "nem.json");
  const conteudo = fs.readFileSync(caminhoJson, "utf-8");
  const dados = JSON.parse(conteudo);
  const nen = dados.nen || {};

  let processadas = 0;
  for (const secao of SECOES) {
    if (nen[secao.slug] === undefined) continue;

    await SecaoNen.findOrCreate({
      where: { slug: secao.slug },
      defaults: {
        slug: secao.slug,
        titulo: (nen[secao.slug] && nen[secao.slug].titulo) || secao.titulo,
        imagem: null,
        ordem: secao.ordem,
        conteudo: JSON.stringify(nen[secao.slug])
      }
    });
    processadas += 1;
  }

  console.log(`Seed do guia de Nen concluído: ${processadas} seções processadas.`);
  return processadas;
}

module.exports = seedNen;

if (require.main === module) {
  const { sequelize } = require("../models");
  sequelize.sync()
    .then(seedNen)
    .then(() => process.exit(0))
    .catch((erro) => {
      console.error("Erro ao rodar o seed:", erro);
      process.exit(1);
    });
}
