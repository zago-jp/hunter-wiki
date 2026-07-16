require("dotenv").config();
const path = require("path");
const fs = require("fs");
const { Personagem } = require("../models");

async function seedPersonagens() {
  const caminhoJson = path.join(__dirname, "..", "..", "data", "personagens.json");
  const conteudo = fs.readFileSync(caminhoJson, "utf-8");
  const dados = JSON.parse(conteudo);
  const personagens = dados.personagens || [];

  let indice = 0;
  for (const personagem of personagens) {
    indice += 1;

    const dadosComplementares = {
      aparencia: personagem.aparencia,
      personalidade: personagem.personalidade,
      historia: personagem.historia,
      atributos: personagem.atributos,
      nen: personagem.nen,
      tecnicas_basicas: personagem.tecnicas_basicas,
      tecnicas_avancadas: personagem.tecnicas_avancadas,
      relacoes: personagem.relacoes,
      arcos: personagem.arcos,
      habilidades_unicas: personagem.habilidades_unicas,
      transformacoes: personagem.transformacoes,
      conflitos: personagem.conflitos,
      apelidos: personagem.apelidos,
      importancia_narrativa: personagem.importancia_narrativa,
      status: personagem.status
    };

    await Personagem.findOrCreate({
      where: { slug: personagem.id },
      defaults: {
        slug: personagem.id,
        nome: personagem.nome,
        nomeOriginal: personagem.nome_original || "",
        grupo: personagem.grupo || "",
        subgrupo: personagem.subgrupo || "",
        imagem: personagem.imagem || "",
        ordem: indice,
        descricaoCurta: personagem.descricao_curta || "",
        descricaoCompleta: personagem.descricao_completa || "",
        dadosComplementares: JSON.stringify(dadosComplementares)
      }
    });
  }

  console.log(`Seed de personagens concluído: ${personagens.length} personagens processados.`);
  return personagens.length;
}

module.exports = seedPersonagens;

if (require.main === module) {
  const { sequelize } = require("../models");
  sequelize.sync()
    .then(seedPersonagens)
    .then(() => process.exit(0))
    .catch((erro) => {
      console.error("Erro ao rodar o seed:", erro);
      process.exit(1);
    });
}
