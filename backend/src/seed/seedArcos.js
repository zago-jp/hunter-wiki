require("dotenv").config();
const path = require("path");
const fs = require("fs");
const { Arco } = require("../models");

async function seedArcos() {
  const caminhoJson = path.join(__dirname, "..", "..", "data", "arco.json");
  const conteudo = fs.readFileSync(caminhoJson, "utf-8");
  const dados = JSON.parse(conteudo);
  const arcos = dados.arcos || [];

  for (const arco of arcos) {
    const conteudoNarrativo = {
      historia_detalhada: arco.historia_detalhada,
      temas: arco.temas,
      locais: arco.locais,
      participantes: arco.participantes,
      aliados: arco.aliados,
      inimigos: arco.inimigos,
      eventos_principais: arco.eventos_principais,
      conflitos: arco.conflitos,
      evolucao_personagens: arco.evolucao_personagens
    };

    await Arco.findOrCreate({
      where: { slug: arco.id },
      defaults: {
        slug: arco.id,
        titulo: arco.nome,
        descricao: arco.descricao_completa || "",
        imagem: arco.imagem || "",
        ordem: arco.ordem || 0,
        nomeOriginal: arco.nome_original || "",
        descricaoCurta: arco.descricao_curta || "",
        episodios: arco.episodios_2011 || "",
        nivelImportancia: arco.nivel_importancia || "",
        objetivoNarrativo: arco.objetivo_narrativo || "",
        impactoNaHistoria: arco.impacto_na_historia || "",
        ganchoProximoArco: arco.gancho_para_proximo_arco || "",
        conteudoNarrativo: JSON.stringify(conteudoNarrativo)
      }
    });
  }

  console.log(`Seed de arcos concluído: ${arcos.length} arcos processados.`);
  return arcos.length;
}

module.exports = seedArcos;

// Permite continuar rodando este arquivo isoladamente: `node src/seed/seedArcos.js`.
if (require.main === module) {
  const { sequelize } = require("../models");
  sequelize.sync()
    .then(seedArcos)
    .then(() => process.exit(0))
    .catch((erro) => {
      console.error("Erro ao rodar o seed:", erro);
      process.exit(1);
    });
}
