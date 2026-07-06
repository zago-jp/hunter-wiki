const express = require("express");
const path = require("path");
const fs = require("fs");
const router = express.Router();
const autenticar = require("../middlewares/authMiddleware");

router.use(autenticar);

router.get("/", (req, res) => {
  try {
    const caminho = path.join(__dirname, "..", "..", "data", "personagens.json");
    const conteudo = fs.readFileSync(caminho, "utf-8");
    const dados = JSON.parse(conteudo);
    return res.status(200).json(dados.personagens || []);
  } catch (erro) {
    return res.status(500).json({ erro: "Erro ao carregar personagens.", detalhes: erro.message });
  }
});

module.exports = router;