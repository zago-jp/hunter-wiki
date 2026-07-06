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
  const rotuloNome = document.querySelector("#rotulo-nome");
  const campoNome = document.querySelector("#campo-nome");
  const botao = document.querySelector("#botao-enviar");
  const alternar = document.querySelector("#alternar-modo");

  titulo.textContent = modoRegistro ? "Criar conta" : "Entrar";
  botao.textContent = modoRegistro ? "Criar conta" : "Entrar";
  rotuloNome.style.display = modoRegistro ? "block" : "none";
  campoNome.style.display = modoRegistro ? "block" : "none";
  campoNome.required = modoRegistro;
  alternar.textContent = modoRegistro
    ? "Já tem conta? Entrar"
    : "Ainda não tem conta? Criar uma conta";
}

function exibirErro(mensagem) {
  const caixa = document.querySelector("#mensagem-erro");
  caixa.textContent = mensagem;
  caixa.style.display = mensagem ? "block" : "none";
}

async function tratarEnvio(evento) {
  evento.preventDefault();
  exibirErro("");

  const email = document.querySelector("#campo-email").value.trim();
  const senha = document.querySelector("#campo-senha").value;
  const nome = document.querySelector("#campo-nome").value.trim();

  try {
    if (modoRegistro) {
      await window.HXHApi.registrar(nome, email, senha);
      await window.HXHApi.login(email, senha);
    } else {
      await window.HXHApi.login(email, senha);
    }
    window.location.href = "index.html";
  } catch (erro) {
    exibirErro(erro.message);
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
