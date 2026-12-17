const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

test("uma sessão expirada é descartada e redireciona para o login", async () => {
  const dados = new Map();
  const storage = {
    getItem: k => dados.get(k), setItem: (k, v) => dados.set(k, v),
    removeItem: k => dados.delete(k)
  };
  const window = { location: {}, HXH_API_URL: "https://api.example.invalid/" };
  const fetch = jest.fn().mockResolvedValueOnce({ ok: true, json: async () => ({token: "simulado"}) })
    .mockResolvedValueOnce({ status: 401 });
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../../frontend/js/api.js"), "utf8"),
    { window, sessionStorage: storage, localStorage: storage, fetch, URL });
  const api = window.HXHApi;
  await api.login("leitor@example.invalid", "simulada");
  expect(api.estaAutenticado()).toBe(true);
  expect(fetch.mock.calls[0][0]).toBe("https://api.example.invalid/auth/login");
  await expect(api.getArcos()).rejects.toThrow("Sessão expirada");
  expect(api.estaAutenticado()).toBe(false);
  expect(window.location.href).toBe("login.html");
});
