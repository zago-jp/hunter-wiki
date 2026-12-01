const { Administrador } = require("../models");

async function exigirAdministrador(req, res, next) {
  try {
    const permissao = await Administrador.findByPk(req.usuario.id);
    if (!permissao) {
      return res.status(403).json({ erro: "A edição exige uma conta administradora." });
    }
    return next();
  } catch (erro) {
    return next(erro);
  }
}

module.exports = exigirAdministrador;
