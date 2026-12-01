const express = require("express");
const router = express.Router();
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
router.post("/secoes", exigirAdministrador, criar);
router.put("/secoes/:id", exigirAdministrador, atualizar);
router.delete("/secoes/:id", exigirAdministrador, remover);

module.exports = router;
