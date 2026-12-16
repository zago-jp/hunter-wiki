const express = require("express");
const router = express.Router();
const validarEntrada = require("../middlewares/validarEntrada");
const autenticar = require("../middlewares/authMiddleware");
const {
  listarAgregado,
  listarSecoes,
  buscarSecao,
  criar,
  atualizar,
  remover
} = require("../controllers/secaoNenController");

const exigirAdministrador = require("../middlewares/exigirAdministrador");

router.use(autenticar);

// Guia completo, no formato consumido pela página nem.html.
router.get("/", listarAgregado);

// CRUD administrativo, seção por seção (introdução, aura, técnicas...).
router.get("/secoes", listarSecoes);
router.get("/secoes/:id", buscarSecao);
router.post("/secoes", exigirAdministrador, validarEntrada("nen"), criar);
router.put("/secoes/:id", exigirAdministrador, validarEntrada("nen", true), atualizar);
router.delete("/secoes/:id", exigirAdministrador, remover);

module.exports = router;
