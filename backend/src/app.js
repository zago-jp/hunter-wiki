require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const arcoRoutes = require("./routes/arcoRoutes");
const personagensRoutes = require("./routes/personagensRoutes");
const nenRoutes = require("./routes/nenRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/arcos", arcoRoutes);
app.use("/personagens", personagensRoutes);
app.use("/nen", nenRoutes);

app.get("/", (req, res) => {
  res.json({ mensagem: "API Hunter Wiki rodando." });
});

module.exports = app;