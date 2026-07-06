"use strict";

/**
 * Página do guia de Nen.
 *
 * Renderiza uma versão direta do sistema de aura: introdução, técnicas,
 * tipos, condições e exemplos principais.
 */

const {
  criarElemento,
  limpar,
  carregarJson,
  textoSeguro,
  temItens,
  adicionarSeExistir,
  criarParagrafo,
  configurarImagem,
  criarTags,
  criarLista,
  criarMapaPorId,
  renderizarErro,
  renderizarSecao
} = window.HXHUtils;

const IMAGEM_HERO_NEN = "assets/imagens/nen/nen-introducao.png";
const IMAGEM_FALLBACK_NEN = "assets/imagens/geral/logo-hunter-wiki.png";

function criarItemDescricao(item) {
  const li = criarElemento("li");
  li.appendChild(criarElemento("strong", "", item.nome + ": "));
  li.appendChild(document.createTextNode(textoSeguro(item.descricao, "")));
  adicionarSeExistir(li, criarParagrafo(item.funcao || item.estilo_uso));
  return li;
}

function criarMiniCardPersonagem(personagem, titulo, subtitulo) {
  const link = criarElemento("a", "mini-card");
  const img = criarElemento("img");
  const corpo = criarElemento("div");

  link.href = personagem ? "personagem.html?id=" + encodeURIComponent(personagem.id) : "#";
  if (personagem) link.setAttribute("aria-label", "Abrir perfil de " + personagem.nome);
  configurarImagem(img, personagem && personagem.imagem, titulo, IMAGEM_FALLBACK_NEN);
  corpo.appendChild(criarElemento("strong", "", titulo));
  adicionarSeExistir(corpo, criarParagrafo(subtitulo));

  link.appendChild(img);
  link.appendChild(corpo);
  return link;
}

function renderizarHero(container, nen) {
  const hero = criarElemento("section", "hero");
  const img = criarElemento("img");
  const overlay = criarElemento("div", "hero-overlay");
  const content = criarElemento("div", "container hero-content");

  configurarImagem(img, IMAGEM_HERO_NEN, textoSeguro(nen.introducao && nen.introducao.titulo, "Nen"), IMAGEM_FALLBACK_NEN);
  content.appendChild(criarElemento("p", "eyebrow", "Sistema de poder"));
  content.appendChild(criarElemento("h1", "", textoSeguro(nen.introducao && nen.introducao.titulo, "Nen")));
  content.appendChild(criarElemento("p", "", textoSeguro(nen.introducao && nen.introducao.descricao, "")));

  hero.appendChild(img);
  hero.appendChild(overlay);
  hero.appendChild(content);
  container.appendChild(hero);
}

function renderizarIntroducao(layout, nen) {
  const aura = nen.aura || {};
  renderizarSecao(layout, "Introdução", "introducao", [
    criarParagrafo(nen.introducao && nen.introducao.descricao),
    criarElemento("h3", "", "Aura"),
    criarParagrafo(aura.descricao),
    criarElemento("h3", "", "Importância"),
    criarParagrafo(aura.importancia),
    criarElemento("h3", "", "Risco"),
    criarParagrafo(aura.risco)
  ]);
}

function renderizarTecnicas(layout, titulo, id, tecnicas) {
  renderizarSecao(layout, titulo, id, temItens(tecnicas) ? criarLista(tecnicas, criarItemDescricao) : null);
}

function renderizarTipos(layout, tipos, personagensPorId) {
  const grid = criarElemento("div", "type-grid");

  (tipos || []).forEach(function (tipo) {
    const personagem = personagensPorId[tipo.personagem_exemplo_id];
    const card = criarElemento("article", "type-card");
    card.appendChild(criarElemento("h3", "", tipo.nome));
    adicionarSeExistir(card, criarParagrafo(tipo.descricao));
    card.appendChild(criarTags([tipo.estilo_uso, personagem && personagem.nome]));
    grid.appendChild(card);
  });

  renderizarSecao(layout, "Tipos de Nen", "tipos", grid.children.length ? grid : null);
}

function renderizarCondicoes(layout, condicoes, personagensPorId) {
  const dados = condicoes || {};
  const alias = criarElemento("span", "anchor-offset");
  const grid = criarElemento("div", "mini-grid");

  // Mantém compatibilidade com links antigos para nem.html#contratos.
  alias.id = "contratos";
  (dados.exemplos || []).forEach(function (exemplo) {
    grid.appendChild(criarMiniCardPersonagem(
      personagensPorId[exemplo.personagem_id],
      textoSeguro(exemplo.nome, "Exemplo"),
      exemplo.descricao
    ));
  });

  renderizarSecao(layout, "Condições e restrições", "condicoes-e-restricoes", [
    alias,
    criarParagrafo(dados.descricao),
    criarParagrafo(dados.por_que_aumentam_poder),
    grid.children.length ? grid : null
  ]);
}

function renderizarExemplos(layout, exemplos, personagensPorId) {
  const grid = criarElemento("div", "mini-grid");

  (exemplos || []).forEach(function (exemplo) {
    const personagem = personagensPorId[exemplo.personagem_id];
    grid.appendChild(criarMiniCardPersonagem(
      personagem,
      textoSeguro(exemplo.nome, personagem && personagem.nome),
      [exemplo.tipo, exemplo.habilidade].filter(Boolean).join(" - ")
    ));
  });

  renderizarSecao(layout, "Exemplos", "exemplos", grid.children.length ? grid : null);
}

function renderizarGlossario(layout, glossario) {
  renderizarSecao(layout, "Glossário", "glossario", temItens(glossario) ? criarLista(glossario, function (entrada) {
    const item = criarElemento("li");
    item.appendChild(criarElemento("strong", "", entrada.termo + ": "));
    item.appendChild(document.createTextNode(textoSeguro(entrada.definicao, "")));
    return item;
  }) : null);
}

function sincronizarAncoraAtual() {
  // Depois da renderização dinâmica, reposiciona a tela caso a URL já tenha hash.
  const id = decodeURIComponent(window.location.hash.replace("#", ""));
  const alvo = id && document.getElementById(id);
  if (alvo) alvo.scrollIntoView();
}

function renderizarNen(nen, personagens) {
  document.title = "Nen | Hunter x Hunter";

  const container = document.querySelector("#pagina-nen");
  const personagensPorId = criarMapaPorId(personagens);
  const wrapper = criarElemento("div", "container");
  const layout = criarElemento("div", "detail-layout");

  limpar(container);
  renderizarHero(container, nen);
  renderizarIntroducao(layout, nen);
  renderizarTecnicas(layout, "Técnicas básicas", "tecnicas-basicas", nen.tecnicas_basicas);
  renderizarTecnicas(layout, "Técnicas avançadas", "tecnicas-avancadas", nen.tecnicas_avancadas);
  renderizarTipos(layout, nen.tipos, personagensPorId);
  renderizarCondicoes(layout, nen.condicoes_e_restricoes, personagensPorId);
  renderizarExemplos(layout, nen.exemplos, personagensPorId);
  renderizarGlossario(layout, nen.glossario);

  wrapper.appendChild(layout);
  container.appendChild(wrapper);
  requestAnimationFrame(sincronizarAncoraAtual);
}

function exibirErro(mensagem) {
  renderizarErro("#pagina-nen", {
    titulo: "Guia de Nen indisponível",
    mensagem: mensagem,
    envolverContainer: true
  });
}

async function iniciarNen() {
  try {
    const respostas = await Promise.all([
      carregarJson("data/nem.json", "Não foi possível carregar o guia de Nen."),
      carregarJson("data/personagens.json", "Não foi possível carregar os personagens.")
    ]);
    const nen = respostas[0].nen;

    if (!nen) return exibirErro("As informações de Nen não foram encontradas.");
    renderizarNen(nen, respostas[1].personagens || []);
  } catch (erro) {
    exibirErro(erro.message);
  }
}

document.addEventListener("DOMContentLoaded", iniciarNen);
