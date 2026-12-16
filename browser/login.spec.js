// Execute com o Playwright Test e Chromium. As respostas HTTP são sintéticas.
const { test, expect } = require("@playwright/test");

test("login inválido mantém o formulário disponível e anuncia a falha", async ({ page }) => {
  await page.route("**/auth/login", route => route.fulfill({
    status: 401, headers: { "Access-Control-Allow-Origin": "*" },
    json: { erro: "Credenciais inválidas." }
  }));
  await page.goto("http://127.0.0.1:5500/login.html");
  await page.getByLabel("Email").fill("leitor@example.invalid");
  await page.getByLabel("Senha").fill("entrada-de-teste");
  const enviar = page.getByRole("button", { name: "Entrar", exact: true });
  await enviar.click();
  await expect(page.getByRole("alert")).toHaveText("Credenciais inválidas.");
  await expect(enviar).toBeEnabled();
});
