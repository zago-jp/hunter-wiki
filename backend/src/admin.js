const { sequelize, Usuario, Administrador } = require("./models");

async function promover() {
  const email = process.argv[2];
  if (!email) throw new Error("Informe o e-mail da sua conta local.");
  await sequelize.sync();
  const usuario = await Usuario.findOne({ where: { email } });
  if (!usuario) throw new Error("Cadastre a conta na wiki antes de promovê-la.");
  await Administrador.findOrCreate({ where: { usuarioId: usuario.id } });
  console.log("Permissão de administrador concedida.");
}

promover().catch((erro) => {
  console.error(erro.message);
  process.exitCode = 1;
}).finally(() => sequelize.close());
