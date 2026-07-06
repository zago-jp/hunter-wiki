const jwt = require("jsonwebtoken");

function autenticar(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ erro: "Token não fornecido." });
  }

  const partes = authHeader.split(" ");
  if (partes.length !== 2 || partes[0] !== "Bearer") {
    return res.status(401).json({ erro: "Token mal formatado." });
  }

  const token = partes[1];

  jwt.verify(token, process.env.JWT_SECRET, (erro, decoded) => {
    if (erro) {
      return res.status(401).json({ erro: "Token inválido ou expirado." });
    }
    req.usuario = decoded;
    return next();
  });
}

module.exports = autenticar;