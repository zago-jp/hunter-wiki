const { UniqueConstraintError, ValidationError } = require("sequelize");

function tratarErro(erro, req, res, next) {
  if (res.headersSent) return next(erro);
  if (erro instanceof UniqueConstraintError) {
    return res.status(409).json({ erro: "Já existe um registro com esse valor." });
  }
  if (erro instanceof ValidationError || erro.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "Dados inválidos." });
  }
  if (erro.type === "entity.too.large") {
    return res.status(413).json({ erro: "Corpo da requisição muito grande." });
  }
  console.error("Falha na API Hunter Wiki", req.method, erro.name, erro.stack?.split("\n").slice(1, 4).join("\n"));
  return res.status(500).json({ erro: "Erro interno ao processar a requisição." });
}

module.exports = tratarErro;
