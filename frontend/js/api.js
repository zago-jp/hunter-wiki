(function () {
  "use strict";

  /**
   * Cliente da API do backend (Hunter Wiki).
   *
   * Centraliza:
   * - a URL base do backend;
   * - o armazenamento do token JWT (sessionStorage);
   * - chamadas autenticadas (GET/POST/PUT/DELETE) com o header Authorization;
   * - o redirecionamento automático para login.html quando o token
   *   não existe ou expira (resposta 401).
   *
   * Nenhuma página deve mais usar fetch() direto em arquivo local (data/*.json).
   * Toda leitura de dados passa por aqui, que por sua vez conversa com a API.
   */

  const base = new URL(window.HXH_API_URL || "http://localhost:3000");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
  if (base.username || base.password || base.search || base.hash ||
      !(base.protocol === "https:" || (local && base.protocol === "http:"))) {
    throw new Error("Configure uma URL HTTPS ou um servidor local para a API.");
  }
  const API_BASE_URL = base.href.replace(/\/+$/, "");
  // Descarta sessões persistentes de versões anteriores.
  localStorage.removeItem("hxh_token");
  const CHAVE_TOKEN = "hxh_token:" + API_BASE_URL;

  function obterToken() {
    return sessionStorage.getItem(CHAVE_TOKEN);
  }

  function definirToken(token) {
    sessionStorage.setItem(CHAVE_TOKEN, token);
  }

  function limparToken() {
    sessionStorage.removeItem(CHAVE_TOKEN);
  }

  function estaAutenticado() {
    return Boolean(obterToken());
  }

  // Chamada em toda página protegida antes de renderizar qualquer coisa.
  // Se não houver token, manda o usuário para o login e interrompe o fluxo da página.
  function exigirAutenticacao() {
    if (estaAutenticado()) return true;
    window.location.href = "login.html";
    return false;
  }

  function irParaLogin() {
    limparToken();
    window.location.href = "login.html";
  }

  async function requisitar(caminho, opcoes) {
    const config = opcoes || {};
    const cabecalhos = Object.assign({ "Content-Type": "application/json" }, config.headers || {});
    const token = obterToken();

    if (token) cabecalhos.Authorization = "Bearer " + token;

    let resposta;
    try {
      resposta = await fetch(API_BASE_URL + caminho, {
        method: config.method || "GET",
        headers: cabecalhos,
        body: config.body ? JSON.stringify(config.body) : undefined
      });
    } catch (erro) {
      throw new Error("Não foi possível conectar ao servidor. Verifique se o backend está rodando em " + API_BASE_URL + ".");
    }

    // Token ausente/expirado/inválido: qualquer rota protegida responde 401.
    if (resposta.status === 401) {
      irParaLogin();
      throw new Error("Sessão expirada. Faça login novamente.");
    }

    if (!resposta.ok) {
      let detalhe = "Erro " + resposta.status;
      try {
        const corpo = await resposta.json();
        detalhe = corpo.erro || detalhe;
      } catch (_) {
        // resposta sem corpo JSON; mantém a mensagem padrão
      }
      throw new Error(detalhe);
    }

    if (resposta.status === 204) return null;
    return resposta.json();
  }

  // --- Autenticação ---

  async function login(email, senha) {
    const resposta = await fetch(API_BASE_URL + "/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, senha: senha })
    });

    const corpo = await resposta.json().catch(function () { return {}; });
    if (!resposta.ok) throw new Error(corpo.erro || "Credenciais inválidas.");

    definirToken(corpo.token);
    return corpo;
  }

  async function registrar(nome, email, senha) {
    const resposta = await fetch(API_BASE_URL + "/auth/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: nome, email: email, senha: senha })
    });

    const corpo = await resposta.json().catch(function () { return {}; });
    if (!resposta.ok) throw new Error(corpo.erro || "Não foi possível criar a conta.");
    return corpo;
  }

  function logout() {
    irParaLogin();
  }

  // --- Dados da enciclopédia (via backend, nunca via arquivo local) ---

  function getArcos() {
    return requisitar("/arcos");
  }

  function getArcoPorId(id) {
    return requisitar("/arcos/" + encodeURIComponent(id));
  }

  function criarArco(dados) {
    return requisitar("/arcos", { method: "POST", body: dados });
  }

  function atualizarArco(id, dados) {
    return requisitar("/arcos/" + encodeURIComponent(id), { method: "PUT", body: dados });
  }

  function removerArco(id) {
    return requisitar("/arcos/" + encodeURIComponent(id), { method: "DELETE" });
  }

  function getPersonagens() {
    return requisitar("/personagens");
  }

  function getPersonagemPorId(id) {
    return requisitar("/personagens/" + encodeURIComponent(id));
  }

  function criarPersonagem(dados) {
    return requisitar("/personagens", { method: "POST", body: dados });
  }

  function atualizarPersonagem(id, dados) {
    return requisitar("/personagens/" + encodeURIComponent(id), { method: "PUT", body: dados });
  }

  function removerPersonagem(id) {
    return requisitar("/personagens/" + encodeURIComponent(id), { method: "DELETE" });
  }

  function getNen() {
    return requisitar("/nen");
  }

  function getSecoesNen() {
    return requisitar("/nen/secoes");
  }

  function criarSecaoNen(dados) {
    return requisitar("/nen/secoes", { method: "POST", body: dados });
  }

  function atualizarSecaoNen(id, dados) {
    return requisitar("/nen/secoes/" + encodeURIComponent(id), { method: "PUT", body: dados });
  }

  function removerSecaoNen(id) {
    return requisitar("/nen/secoes/" + encodeURIComponent(id), { method: "DELETE" });
  }

  window.HXHApi = {
    API_BASE_URL: API_BASE_URL,
    estaAutenticado: estaAutenticado,
    exigirAutenticacao: exigirAutenticacao,
    login: login,
    registrar: registrar,
    logout: logout,
    getArcos: getArcos,
    getArcoPorId: getArcoPorId,
    criarArco: criarArco,
    atualizarArco: atualizarArco,
    removerArco: removerArco,
    getPersonagens: getPersonagens,
    getPersonagemPorId: getPersonagemPorId,
    criarPersonagem: criarPersonagem,
    atualizarPersonagem: atualizarPersonagem,
    removerPersonagem: removerPersonagem,
    getNen: getNen,
    getSecoesNen: getSecoesNen,
    criarSecaoNen: criarSecaoNen,
    atualizarSecaoNen: atualizarSecaoNen,
    removerSecaoNen: removerSecaoNen
  };
})();
