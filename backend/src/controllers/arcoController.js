const { Arco } = require("../models");

// Transforma a linha do banco (colunas normalizadas + conteudoNarrativo em JSON)
// de volta no formato que o front-end (arco.js, main.js, personagem.js) já
// consome, incluindo o "id" original em formato slug usado nas URLs e nas
// referências dentro de personagens.json / nem.json.
function paraFormatoFrontend(arco) {
  const dados = arco.toJSON ? arco.toJSON() : arco;
  let conteudo = {};
  try {
    conteudo = dados.conteudoNarrativo ? JSON.parse(dados.conteudoNarrativo) : {};
  } catch (_) {
    conteudo = {};
  }

  return Object.assign(
    {
      id: dados.slug,
      nome: dados.titulo,
      nome_original: dados.nomeOriginal,
      ordem: dados.ordem,
      imagem: dados.imagem,
      episodios_2011: dados.episodios,
      descricao_curta: dados.descricaoCurta,
      descricao_completa: dados.descricao,
      objetivo_narrativo: dados.objetivoNarrativo,
      impacto_na_historia: dados.impactoNaHistoria,
      gancho_para_proximo_arco: dados.ganchoProximoArco,
      nivel_importancia: dados.nivelImportancia,
      // Mantém o id numérico do banco disponível para uso administrativo (CRUD).
      dbId: dados.id
    },
    conteudo
  );
}

// Aceita tanto o id numérico do banco (uso administrativo) quanto o slug
// original usado pelo front-end nas URLs (ex.: "hunter-exam").
async function encontrarArco(identificador) {
  if (/^\d+$/.test(identificador)) {
    const porPk = await Arco.findByPk(identificador);
    if (porPk) return porPk;
  }
  return Arco.findOne({ where: { slug: identificador } });
}

async function listar(req, res) {
  try {
    const arcos = await Arco.findAll({ order: [["ordem", "ASC"]] });
    return res.status(200).json(arcos.map(paraFormatoFrontend));
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao listar arcos.", detalhes: erro.message });
  }
}

async function buscarPorId(req, res) {
  try {
    const arco = await encontrarArco(req.params.id);
    if (!arco) {
      return res.status(404).json({ erro: "Arco não encontrado." });
    }
    return res.status(200).json(paraFormatoFrontend(arco));
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao buscar arco.", detalhes: erro.message });
  }
}

async function criar(req, res) {
  try {
    const { titulo, descricao, imagem, ordem, slug } = req.body;

    if (!titulo || !descricao) {
      return res.status(400).json({ erro: "Título e descrição são obrigatórios." });
    }

    const arco = await Arco.create({ titulo, descricao, imagem, ordem, slug });
    return res.status(201).json(arco);
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao criar arco.", detalhes: erro.message });
  }
}

async function atualizar(req, res) {
  try {
    const arco = await Arco.findByPk(req.params.id);
    if (!arco) {
      return res.status(404).json({ erro: "Arco não encontrado." });
    }

    const { titulo, descricao, imagem, ordem, slug } = req.body;
    const atualizacoes = { titulo, descricao, imagem, ordem, slug };
    Object.keys(atualizacoes).forEach((chave) => {
      if (atualizacoes[chave] === undefined) delete atualizacoes[chave];
    });

    await arco.update(atualizacoes);

    return res.status(200).json(arco);
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao atualizar arco.", detalhes: erro.message });
  }
}

async function remover(req, res) {
  try {
    const arco = await Arco.findByPk(req.params.id);
    if (!arco) {
      return res.status(404).json({ erro: "Arco não encontrado." });
    }

    await arco.destroy();
    return res.status(204).send();
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao remover arco.", detalhes: erro.message });
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, remover };
