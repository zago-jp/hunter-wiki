const express = require("express");
const router = express.Router();
const validarEntrada = require("../middlewares/validarEntrada");
const { registrar, login } = require("../controllers/authController");

router.post("/registro", validarEntrada("registro"), registrar);
router.post("/login", validarEntrada("login"), login);

module.exports = router;