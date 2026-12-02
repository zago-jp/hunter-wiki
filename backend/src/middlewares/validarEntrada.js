const texto = (maximo) => (valor) =>
  typeof valor === "string" && valor.trim().length > 0 && valor.length <= maximo;

const email = (valor) => texto(254)(valor) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
const slug = (valor) => texto(255)(valor) && /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(valor);
const ordem = (valor) => Number.isInteger(valor) && valor >= 0 && valor <= 2147483647;
const senhaNova = (valor) => texto(72)(valor) && Buffer.byteLength(valor, "utf8") <= 72;
const imagem = (valor) => valor === null || (
  typeof valor === "string" && valor.length <= 2048 &&
  URL.canParse(valor, "https://example.invalid/") &&
  ["http:", "https:"].includes(new URL(valor, "https://example.invalid/").protocol)
);

function objetoJson(valor) {
  try {
    const objeto = typeof valor === "string" ? JSON.parse(valor) : valor;
    return objeto !== null && typeof objeto === "object";
  } catch {
    return false;
  }
}

const camposComuns = { slug, ordem, imagem };
const esquemas = {
  registro: { campos: { nome: texto(255), email, senha: senhaNova }, obrigatorios: ["nome", "email", "senha"] },
  login: { campos: { email, senha: texto(100000) }, obrigatorios: ["email", "senha"] },
  arco: { campos: { ...camposComuns, slug: (valor) => valor === null || slug(valor), titulo: texto(255), descricao: texto(90000) }, obrigatorios: ["titulo", "descricao"] },
  personagem: {
    campos: { ...camposComuns, slug: (valor) => valor === null || slug(valor), nome: texto(255), descricaoCompleta: texto(90000),
      dadosComplementares: (valor) => valor === null || objetoJson(valor) },
    obrigatorios: ["nome", "descricaoCompleta"]
  },
  nen: { campos: { ...camposComuns, titulo: texto(255), conteudo: objetoJson }, obrigatorios: ["slug", "titulo", "conteudo"] }
};

function validarEntrada(tipo, parcial = false) {
  const { campos, obrigatorios } = esquemas[tipo];
  return function (req, res, next) {
    const dados = req.body;
    if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
      return res.status(400).json({ erro: "Envie um objeto JSON." });
    }
    for (const [campo, verificar] of Object.entries(campos)) {
      const presente = Object.hasOwn(dados, campo);
      if ((presente && !verificar(dados[campo])) || (!presente && !parcial && obrigatorios.includes(campo))) {
        return res.status(400).json({ erro: `Campo inválido ou ausente: ${campo}.` });
      }
    }
    return next();
  };
}

module.exports = validarEntrada;
