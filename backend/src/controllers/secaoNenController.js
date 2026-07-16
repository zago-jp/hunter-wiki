const { SecaoNen } = require("../models");

function paraFormatoAdmin(secao) {
  const dados = secao.toJSON ? secao.toJSON() : secao;
  let conteudo = null;
  try {
    conteudo = dados.conteudo ? JSON.parse(dados.conteudo) : null;
  } catch (_) {
    conteudo = dados.conteudo;
  }

  return {
    id: dados.id,
    slug: dados.slug,
    titulo: dados.titulo,
    imagem: dados.imagem,
    ordem: dados.ordem,
    conteudo
  };
}

// Formato usado pelo guia público (nem.html): um objeto único com uma chave
// por seção, igual ao antigo data/nem.json — mantém o front-end funcionando
// sem alterações, mesmo com os dados agora vindo de várias linhas no banco.
async function listarAgregado(req, res) {
  try {
    const secoes = await SecaoNen.findAll({ order: [["ordem", "ASC"]] });
    const guia = {};
    secoes.forEach((secao) => {
      const dados = secao.toJSON();
      try {
        guia[dados.slug] = dados.conteudo ? JSON.parse(dados.conteudo) : null;
      } catch (_) {
        guia[dados.slug] = dados.conteudo;
      }
    });
    return res.status(200).json(guia);
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao carregar guia de Nen.", detalhes: erro.message });
  }
}

// Listagem "crua" das seções, usada pelo painel administrativo para
// criar/editar/remover cada bloco do guia individualmente.
async function listarSecoes(req, res) {
  try {
    const secoes = await SecaoNen.findAll({ order: [["ordem", "ASC"]] });
    return res.status(200).json(secoes.map(paraFormatoAdmin));
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao listar seções de Nen.", detalhes: erro.message });
  }
}

async function buscarSecao(req, res) {
  try {
    const secao = await SecaoNen.findByPk(req.params.id);
    if (!secao) {
      return res.status(404).json({ erro: "Seção não encontrada." });
    }
    return res.status(200).json(paraFormatoAdmin(secao));
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao buscar seção.", detalhes: erro.message });
  }
}

async function criar(req, res) {
  try {
    const { slug, titulo, imagem, ordem, conteudo } = req.body;

    if (!slug || !titulo || conteudo === undefined) {
      return res.status(400).json({ erro: "Slug, título e conteúdo são obrigatórios." });
    }

    const secao = await SecaoNen.create({
      slug,
      titulo,
      imagem,
      ordem,
      conteudo: typeof conteudo === "string" ? conteudo : JSON.stringify(conteudo)
    });

    return res.status(201).json(paraFormatoAdmin(secao));
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao criar seção.", detalhes: erro.message });
  }
}

async function atualizar(req, res) {
  try {
    const secao = await SecaoNen.findByPk(req.params.id);
    if (!secao) {
      return res.status(404).json({ erro: "Seção não encontrada." });
    }

    const { slug, titulo, imagem, ordem, conteudo } = req.body;
    const atualizacoes = { slug, titulo, imagem, ordem };
    Object.keys(atualizacoes).forEach((chave) => {
      if (atualizacoes[chave] === undefined) delete atualizacoes[chave];
    });

    if (conteudo !== undefined) {
      atualizacoes.conteudo = typeof conteudo === "string" ? conteudo : JSON.stringify(conteudo);
    }

    await secao.update(atualizacoes);
    return res.status(200).json(paraFormatoAdmin(secao));
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao atualizar seção.", detalhes: erro.message });
  }
}

async function remover(req, res) {
  try {
    const secao = await SecaoNen.findByPk(req.params.id);
    if (!secao) {
      return res.status(404).json({ erro: "Seção não encontrada." });
    }

    await secao.destroy();
    return res.status(204).send();
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao remover seção.", detalhes: erro.message });
  }
}

module.exports = { listarAgregado, listarSecoes, buscarSecao, criar, atualizar, remover };
