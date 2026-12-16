const { Personagem } = require("../models");

// Transforma a linha do banco (colunas normalizadas + dadosComplementares em
// JSON) de volta no formato que o front-end (main.js, personagem.js, arco.js)
// já consome, incluindo o "id" original em formato slug usado nas URLs.
function paraFormatoFrontend(personagem) {
  const dados = personagem.toJSON ? personagem.toJSON() : personagem;
  let complementares = {};
  try {
    complementares = dados.dadosComplementares ? JSON.parse(dados.dadosComplementares) : {};
  } catch (_) {
    complementares = {};
  }

  return Object.assign(
    {
      id: dados.slug,
      nome: dados.nome,
      nome_original: dados.nomeOriginal,
      grupo: dados.grupo,
      subgrupo: dados.subgrupo,
      imagem: dados.imagem,
      ordem: dados.ordem,
      descricao_curta: dados.descricaoCurta,
      descricao_completa: dados.descricaoCompleta,
      // Mantém o id numérico do banco disponível para uso administrativo (CRUD).
      dbId: dados.id
    },
    complementares
  );
}

// Aceita tanto o id numérico do banco (uso administrativo) quanto o slug
// original usado pelo front-end nas URLs (ex.: "gon-freecss").
async function encontrarPersonagem(identificador) {
  if (/^\d+$/.test(identificador)) {
    const porPk = await Personagem.findByPk(identificador);
    if (porPk) return porPk;
  }
  return Personagem.findOne({ where: { slug: identificador } });
}

async function listar(req, res, next) {
  try {
    const personagens = await Personagem.findAll({ order: [["ordem", "ASC"]] });
    return res.status(200).json(personagens.map(paraFormatoFrontend));
  } catch (erro) {
    return next(erro);
  }
}

async function buscarPorId(req, res, next) {
  try {
    const personagem = await encontrarPersonagem(req.params.id);
    if (!personagem) {
      return res.status(404).json({ erro: "Personagem não encontrado." });
    }
    return res.status(200).json(paraFormatoFrontend(personagem));
  } catch (erro) {
    return next(erro);
  }
}

async function criar(req, res, next) {
  try {
    const {
      slug, nome, nomeOriginal, grupo, subgrupo, imagem, ordem,
      descricaoCurta, descricaoCompleta, dadosComplementares
    } = req.body;

    if (!nome || !descricaoCompleta) {
      return res.status(400).json({ erro: "Nome e descrição completa são obrigatórios." });
    }

    const personagem = await Personagem.create({
      slug,
      nome,
      nomeOriginal,
      grupo,
      subgrupo,
      imagem,
      ordem,
      descricaoCurta,
      descricaoCompleta,
      dadosComplementares: dadosComplementares
        ? (typeof dadosComplementares === "string" ? dadosComplementares : JSON.stringify(dadosComplementares))
        : null
    });

    return res.status(201).json(paraFormatoFrontend(personagem));
  } catch (erro) {
    return next(erro);
  }
}

async function atualizar(req, res, next) {
  try {
    const personagem = await Personagem.findByPk(req.params.id);
    if (!personagem) {
      return res.status(404).json({ erro: "Personagem não encontrado." });
    }

    const {
      slug, nome, nomeOriginal, grupo, subgrupo, imagem, ordem,
      descricaoCurta, descricaoCompleta, dadosComplementares
    } = req.body;

    const atualizacoes = { slug, nome, nomeOriginal, grupo, subgrupo, imagem, ordem, descricaoCurta, descricaoCompleta };
    Object.keys(atualizacoes).forEach((chave) => {
      if (atualizacoes[chave] === undefined) delete atualizacoes[chave];
    });

    if (dadosComplementares !== undefined) {
      atualizacoes.dadosComplementares = typeof dadosComplementares === "string"
        ? dadosComplementares
        : JSON.stringify(dadosComplementares);
    }

    await personagem.update(atualizacoes);

    return res.status(200).json(paraFormatoFrontend(personagem));
  } catch (erro) {
    return next(erro);
  }
}

async function remover(req, res, next) {
  try {
    const personagem = await Personagem.findByPk(req.params.id);
    if (!personagem) {
      return res.status(404).json({ erro: "Personagem não encontrado." });
    }

    await personagem.destroy();
    return res.status(204).send();
  } catch (erro) {
    return next(erro);
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, remover, paraFormatoFrontend };
