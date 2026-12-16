"use strict";

/**
 * Painel administrativo.
 *
 * Três painéis independentes (Arcos, Personagens, Seções de Nen), cada um
 * com uma tabela (GET) e um formulário (POST para criar / PUT para editar /
 * DELETE para remover). Tudo passa pela API do back-end, via window.HXHApi.
 */

function gerarSlug(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function exibirMensagem(elementoId, texto, tipo) {
  const el = document.querySelector("#" + elementoId);
  if (!el) return;
  el.textContent = texto || "";
  el.className = "admin-mensagem" + (tipo ? " " + tipo : "");
}

function alternarAbas() {
  const botoes = document.querySelectorAll(".admin-tabs button[data-aba]");
  botoes.forEach(function (botao) {
    botao.addEventListener("click", function () {
      botoes.forEach(function (b) { b.setAttribute("aria-selected", "false"); });
      botao.setAttribute("aria-selected", "true");

      document.querySelectorAll(".admin-painel").forEach(function (painel) {
        painel.classList.remove("ativo");
      });
      document.querySelector("#painel-" + botao.dataset.aba).classList.add("ativo");
    });
  });
}

function celulaTexto(valor) {
  const celula = document.createElement("td");
  celula.textContent = valor ?? "";
  return celula;
}

function celulaImagem(valor) {
  const celula = celulaTexto("-");
  if (typeof valor !== "string" || !valor.trim()) return celula;
  try {
    const url = new URL(valor, window.location.href);
    if (!["http:", "https:"].includes(url.protocol)) return celula;
    const imagem = document.createElement("img");
    imagem.src = valor;
    imagem.alt = "";
    celula.replaceChildren(imagem);
  } catch {
    // Imagens inválidas mantêm o indicador de ausência.
  }
  return celula;
}

function celulaAcoes(editar, remover) {
  const celula = document.createElement("td");
  for (const [texto, acao] of [["Editar", editar], ["Remover", remover]]) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = texto;
    botao.addEventListener("click", acao);
    celula.appendChild(botao);
  }
  return celula;
}

function mensagemTabela(corpo, colunas, texto) {
  const linha = document.createElement("tr");
  const celula = celulaTexto(texto);
  celula.colSpan = colunas;
  linha.appendChild(celula);
  corpo.replaceChildren(linha);
}

// --- Arcos ---------------------------------------------------------------

async function carregarArcos() {
  const corpo = document.querySelector("#tabela-arcos");
  mensagemTabela(corpo, 4, "Carregando...");
  try {
    const itens = await window.HXHApi.getArcos();
    corpo.replaceChildren();
    for (const arco of itens) {
      const linha = document.createElement("tr");
      linha.append(
        celulaImagem(arco.imagem),
        celulaTexto(arco.nome),
        celulaTexto(arco.ordem),
        celulaAcoes(() => preencherFormArco(arco), () => removerArco(arco.dbId))
      );
      corpo.appendChild(linha);
    }
  } catch (erro) {
    mensagemTabela(corpo, 4, "Erro ao carregar arcos: " + erro.message);
  }
}

function preencherFormArco(arco) {
  document.querySelector("#arco-id").value = arco.dbId;
  document.querySelector("#arco-titulo").value = arco.nome || "";
  document.querySelector("#arco-descricao").value = arco.descricao_completa || "";
  document.querySelector("#arco-imagem").value = arco.imagem || "";
  document.querySelector("#arco-ordem").value = arco.ordem != null ? arco.ordem : 0;
  document.querySelector("#form-arcos-titulo").textContent = "Editar arco";
  document.querySelector("#arco-botao-salvar").textContent = "Salvar alterações";
  exibirMensagem("arco-mensagem", "");
}

function limparFormArco() {
  document.querySelector("#form-arcos").reset();
  document.querySelector("#arco-id").value = "";
  document.querySelector("#form-arcos-titulo").textContent = "Novo arco";
  document.querySelector("#arco-botao-salvar").textContent = "Criar arco";
  exibirMensagem("arco-mensagem", "");
}

async function removerArco(id) {
  if (!window.confirm("Remover este arco? Essa ação não pode ser desfeita.")) return;
  try {
    await window.HXHApi.removerArco(id);
    exibirMensagem("arco-mensagem", "Arco removido.", "sucesso");
    carregarArcos();
  } catch (erro) {
    exibirMensagem("arco-mensagem", erro.message, "erro");
  }
}

function iniciarFormArco() {
  document.querySelector("#form-arcos").addEventListener("submit", async function (evento) {
    evento.preventDefault();
    const id = document.querySelector("#arco-id").value;
    const titulo = document.querySelector("#arco-titulo").value.trim();
    const dados = {
      titulo: titulo,
      descricao: document.querySelector("#arco-descricao").value.trim(),
      imagem: document.querySelector("#arco-imagem").value.trim(),
      ordem: Number(document.querySelector("#arco-ordem").value) || 0
    };

    try {
      if (id) {
        await window.HXHApi.atualizarArco(id, dados);
        exibirMensagem("arco-mensagem", "Arco atualizado.", "sucesso");
      } else {
        dados.slug = gerarSlug(titulo);
        await window.HXHApi.criarArco(dados);
        exibirMensagem("arco-mensagem", "Arco criado.", "sucesso");
      }
      limparFormArco();
      carregarArcos();
    } catch (erro) {
      exibirMensagem("arco-mensagem", erro.message, "erro");
    }
  });

  document.querySelector("#arco-botao-cancelar").addEventListener("click", limparFormArco);
}

// --- Personagens -----------------------------------------------------------

async function carregarPersonagens() {
  const corpo = document.querySelector("#tabela-personagens");
  mensagemTabela(corpo, 5, "Carregando...");
  try {
    const itens = await window.HXHApi.getPersonagens();
    corpo.replaceChildren();
    for (const personagem of itens) {
      const linha = document.createElement("tr");
      linha.append(
        celulaImagem(personagem.imagem),
        celulaTexto(personagem.nome),
        celulaTexto(personagem.grupo),
        celulaTexto(personagem.ordem),
        celulaAcoes(() => preencherFormPersonagem(personagem), () => removerPersonagem(personagem.dbId))
      );
      corpo.appendChild(linha);
    }
  } catch (erro) {
    mensagemTabela(corpo, 5, "Erro ao carregar personagens: " + erro.message);
  }
}

function preencherFormPersonagem(personagem) {
  document.querySelector("#personagem-id").value = personagem.dbId;
  document.querySelector("#personagem-nome").value = personagem.nome || "";
  document.querySelector("#personagem-descricao").value = personagem.descricao_completa || "";
  document.querySelector("#personagem-descricao-curta").value = personagem.descricao_curta || "";
  document.querySelector("#personagem-grupo").value = personagem.grupo || "";
  document.querySelector("#personagem-subgrupo").value = personagem.subgrupo || "";
  document.querySelector("#personagem-imagem").value = personagem.imagem || "";
  document.querySelector("#personagem-ordem").value = personagem.ordem != null ? personagem.ordem : 0;
  document.querySelector("#form-personagens-titulo").textContent = "Editar personagem";
  document.querySelector("#personagem-botao-salvar").textContent = "Salvar alterações";
  exibirMensagem("personagem-mensagem", "");
}

function limparFormPersonagem() {
  document.querySelector("#form-personagens").reset();
  document.querySelector("#personagem-id").value = "";
  document.querySelector("#form-personagens-titulo").textContent = "Novo personagem";
  document.querySelector("#personagem-botao-salvar").textContent = "Criar personagem";
  exibirMensagem("personagem-mensagem", "");
}

async function removerPersonagem(id) {
  if (!window.confirm("Remover este personagem? Essa ação não pode ser desfeita.")) return;
  try {
    await window.HXHApi.removerPersonagem(id);
    exibirMensagem("personagem-mensagem", "Personagem removido.", "sucesso");
    carregarPersonagens();
  } catch (erro) {
    exibirMensagem("personagem-mensagem", erro.message, "erro");
  }
}

function iniciarFormPersonagem() {
  document.querySelector("#form-personagens").addEventListener("submit", async function (evento) {
    evento.preventDefault();
    const id = document.querySelector("#personagem-id").value;
    const nome = document.querySelector("#personagem-nome").value.trim();
    const dados = {
      nome: nome,
      descricaoCompleta: document.querySelector("#personagem-descricao").value.trim(),
      descricaoCurta: document.querySelector("#personagem-descricao-curta").value.trim(),
      grupo: document.querySelector("#personagem-grupo").value.trim(),
      subgrupo: document.querySelector("#personagem-subgrupo").value.trim(),
      imagem: document.querySelector("#personagem-imagem").value.trim(),
      ordem: Number(document.querySelector("#personagem-ordem").value) || 0
    };

    try {
      if (id) {
        await window.HXHApi.atualizarPersonagem(id, dados);
        exibirMensagem("personagem-mensagem", "Personagem atualizado.", "sucesso");
      } else {
        dados.slug = gerarSlug(nome);
        await window.HXHApi.criarPersonagem(dados);
        exibirMensagem("personagem-mensagem", "Personagem criado.", "sucesso");
      }
      limparFormPersonagem();
      carregarPersonagens();
    } catch (erro) {
      exibirMensagem("personagem-mensagem", erro.message, "erro");
    }
  });

  document.querySelector("#personagem-botao-cancelar").addEventListener("click", limparFormPersonagem);
}

// --- Seções de Nen -----------------------------------------------------------

async function carregarSecoesNen() {
  const corpo = document.querySelector("#tabela-nen");
  mensagemTabela(corpo, 4, "Carregando...");
  try {
    const itens = await window.HXHApi.getSecoesNen();
    corpo.replaceChildren();
    for (const secao of itens) {
      const linha = document.createElement("tr");
      linha.append(
        celulaTexto(secao.slug),
        celulaTexto(secao.titulo),
        celulaTexto(secao.ordem),
        celulaAcoes(() => preencherFormNen(secao), () => removerSecaoNen(secao.id))
      );
      corpo.appendChild(linha);
    }
  } catch (erro) {
    mensagemTabela(corpo, 4, "Erro ao carregar seções: " + erro.message);
  }
}

function preencherFormNen(secao) {
  document.querySelector("#nen-id").value = secao.id;
  document.querySelector("#nen-slug").value = secao.slug || "";
  document.querySelector("#nen-titulo").value = secao.titulo || "";
  document.querySelector("#nen-imagem").value = secao.imagem || "";
  document.querySelector("#nen-ordem").value = secao.ordem != null ? secao.ordem : 0;
  document.querySelector("#nen-conteudo").value = JSON.stringify(secao.conteudo, null, 2);
  document.querySelector("#form-nen-titulo").textContent = "Editar seção";
  document.querySelector("#nen-botao-salvar").textContent = "Salvar alterações";
  exibirMensagem("nen-mensagem", "");
}

function limparFormNen() {
  document.querySelector("#form-nen").reset();
  document.querySelector("#nen-id").value = "";
  document.querySelector("#nen-conteudo").value = "{}";
  document.querySelector("#form-nen-titulo").textContent = "Nova seção";
  document.querySelector("#nen-botao-salvar").textContent = "Criar seção";
  exibirMensagem("nen-mensagem", "");
}

async function removerSecaoNen(id) {
  if (!window.confirm("Remover esta seção? Essa ação não pode ser desfeita.")) return;
  try {
    await window.HXHApi.removerSecaoNen(id);
    exibirMensagem("nen-mensagem", "Seção removida.", "sucesso");
    carregarSecoesNen();
  } catch (erro) {
    exibirMensagem("nen-mensagem", erro.message, "erro");
  }
}

function iniciarFormNen() {
  document.querySelector("#form-nen").addEventListener("submit", async function (evento) {
    evento.preventDefault();
    const id = document.querySelector("#nen-id").value;

    let conteudo;
    try {
      conteudo = JSON.parse(document.querySelector("#nen-conteudo").value);
    } catch (erroJson) {
      exibirMensagem("nen-mensagem", "Conteúdo precisa ser um JSON válido.", "erro");
      return;
    }

    const dados = {
      slug: document.querySelector("#nen-slug").value.trim(),
      titulo: document.querySelector("#nen-titulo").value.trim(),
      imagem: document.querySelector("#nen-imagem").value.trim(),
      ordem: Number(document.querySelector("#nen-ordem").value) || 0,
      conteudo: conteudo
    };

    try {
      if (id) {
        await window.HXHApi.atualizarSecaoNen(id, dados);
        exibirMensagem("nen-mensagem", "Seção atualizada.", "sucesso");
      } else {
        await window.HXHApi.criarSecaoNen(dados);
        exibirMensagem("nen-mensagem", "Seção criada.", "sucesso");
      }
      limparFormNen();
      carregarSecoesNen();
    } catch (erro) {
      exibirMensagem("nen-mensagem", erro.message, "erro");
    }
  });

  document.querySelector("#nen-botao-cancelar").addEventListener("click", limparFormNen);
}

// --- Inicialização -----------------------------------------------------------

function iniciarAdmin() {
  if (!window.HXHApi.exigirAutenticacao()) return;

  alternarAbas();

  iniciarFormArco();
  iniciarFormPersonagem();
  iniciarFormNen();

  carregarArcos();
  carregarPersonagens();
  carregarSecoesNen();
}

document.addEventListener("DOMContentLoaded", iniciarAdmin);
