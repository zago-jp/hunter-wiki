"use strict";

/**
 * Página de login/registro.
 *
 * Se o usuário já tem um token salvo, pula direto para a Home. Um único
 * formulário alterna entre "Entrar" e "Criar conta" para reduzir duplicação.
 */

let modoRegistro = false;

function atualizarModoFormulario() {
  const titulo = document.querySelector("#titulo-formulario");
  const subtitulo = document.querySelector("#subtitulo-formulario");
  const grupoNome = document.querySelector("#grupo-nome");
  const campoNome = document.querySelector("#campo-nome");
  const botao = document.querySelector("#botao-enviar");
  const alternar = document.querySelector("#alternar-modo");

  titulo.textContent = modoRegistro ? "Criar conta" : "Entrar";
  botao.textContent = modoRegistro ? "Criar conta" : "Entrar";
  subtitulo.textContent = modoRegistro
    ? "Crie sua conta para acessar a enciclopédia."
    : "Acesse sua conta para continuar explorando a enciclopédia.";

  grupoNome.classList.toggle("is-hidden", !modoRegistro);
  campoNome.required = modoRegistro;
  document.querySelector("#campo-senha").autocomplete = modoRegistro ? "new-password" : "current-password";

  alternar.textContent = modoRegistro
    ? "Já tem conta? Entrar"
    : "Ainda não tem conta? Criar uma conta";
}

function exibirErro(mensagem) {
  const caixa = document.querySelector("#mensagem-erro");
  caixa.textContent = mensagem;
  caixa.classList.toggle("is-visible", Boolean(mensagem));
}

function definirCarregando(carregando) {
  const botao = document.querySelector("#botao-enviar");
  botao.disabled = carregando;
  document.querySelector("#form-login").setAttribute("aria-busy", String(carregando));
  if (carregando) {
    botao.dataset.textoOriginal = botao.textContent;
    botao.textContent = "Enviando...";
  } else if (botao.dataset.textoOriginal) {
    botao.textContent = botao.dataset.textoOriginal;
  }
}

async function tratarEnvio(evento) {
  evento.preventDefault();
  exibirErro("");

  const email = document.querySelector("#campo-email").value.trim();
  const senha = document.querySelector("#campo-senha").value;
  const nome = document.querySelector("#campo-nome").value.trim();

  definirCarregando(true);
  try {
    if (modoRegistro) {
      await window.HXHApi.registrar(nome, email, senha);
      await window.HXHApi.login(email, senha);
    } else {
      await window.HXHApi.login(email, senha);
    }
    window.location.href = "index.html";
  } catch (erro) {
    exibirErro(erro instanceof TypeError ? "Não foi possível conectar à API." : erro.message);
  } finally {
    definirCarregando(false);
  }
}

function iniciarLogin() {
  // Se já está autenticado, não faz sentido ficar na tela de login.
  if (window.HXHApi.estaAutenticado()) {
    window.location.href = "index.html";
    return;
  }

  atualizarModoFormulario();

  document.querySelector("#form-login").addEventListener("submit", tratarEnvio);
  document.querySelector("#alternar-modo").addEventListener("click", function (evento) {
    evento.preventDefault();
    modoRegistro = !modoRegistro;
    exibirErro("");
    atualizarModoFormulario();
  });
}

document.addEventListener("DOMContentLoaded", iniciarLogin);