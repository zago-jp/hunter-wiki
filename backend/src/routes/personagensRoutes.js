const express = require("express");
const router = express.Router();
const validarEntrada = require("../middlewares/validarEntrada");
const autenticar = require("../middlewares/authMiddleware");
const {
  listar,
  buscarPorId,
  criar,
  atualizar,
  remover
} = require("../controllers/personagemController");

const exigirAdministrador = require("../middlewares/exigirAdministrador");

router.use(autenticar);

router.get("/", listar);
router.get("/:id", buscarPorId);
router.post("/", exigirAdministrador, validarEntrada("personagem"), criar);
router.put("/:id", exigirAdministrador, validarEntrada("personagem", true), atualizar);
router.delete("/:id", exigirAdministrador, remover);

module.exports = router;
