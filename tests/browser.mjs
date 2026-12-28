import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || undefined,
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 980 },
  locale: "pt-BR",
  timezoneId: "America/Sao_Paulo",
});
const errors = [];
page.on("pageerror", (err) => errors.push(err.message));
page.on("dialog", (d) => d.accept());
page.on("response", (response) => {
  if (response.status() >= 500)
    errors.push(response.url() + " " + response.status());
});
page.setDefaultTimeout(10000);
const base = "http://127.0.0.1:54919";
const visit = async (path) => {
  const response = await page.goto(base + path);
  assert.ok(response.ok(), path + " failed");
  await page.waitForLoadState("networkidle");
};
const btn = (name) => page.getByRole("button", { name, exact: true });
const input = (name) => page.locator('[name="' + name + '"]');
const visible = (text) =>
  page.getByText(text, { exact: true }).first().waitFor();
async function login(email) {
  await visit("/dashboard");
  assert.equal(new URL(page.url()).pathname, "/login");
  await input("email").fill(email);
  await input("password").fill(process.env.CRM_TEST_PASSWORD);
  await btn("Entrar").click();
  await visible("Visão geral");
}
async function snapshot(name) {
  if (process.env.SHOWCASE === "1") {
    await page.mouse.move(1, 1);
    await page.screenshot({
      path: "public/showcase/" + name + ".png",
      animations: "disabled",
    });
  }
}
try {
  assert.equal((await page.request.post(base + "/api/notes")).status(), 401);
  await login("empty@example.test");
  await visible("Nenhuma tarefa pendente.");
  await visit("/contatos");
  await visible("Nenhum contato encontrado.");
  await visit("/pipeline");
  await visible("Configure as etapas da organização para começar.");
  await btn("Sair").click();
  await page.waitForURL("**/login");
  await input("email").fill("empty@example.test");
  await input("password").fill("incorrect-test-password");
  await btn("Entrar").click();
  await page.getByRole("alert").filter({ hasText: "Confira" }).waitFor();
  await login(process.env.CRM_TEST_EMAIL);
  await visible("12,5%");
  await visible("R$ 222.000,00");
  await snapshot("dashboard-desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  );
  assert.ok(
    await page
      .locator("main")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
    "Dashboard overflow",
  );
  await snapshot("dashboard-mobile");
  await btn("Menu").click();
  await page.getByRole("link", { name: "Contatos", exact: true }).click();
  await visible("Ana Souza");
  await page.setViewportSize({ width: 1440, height: 980 });
  await visit("/contatos");
  await snapshot("contacts-desktop");
  await page.getByLabel("Filtrar contatos").fill("techflow");
  await btn("Buscar").click();
  await visible("1 contato");
  await visible("Ana Souza");
  await visit("/pipeline");
  await visible("Implantação LMS — TechFlow");
  await snapshot("pipeline-desktop");
  await visit("/tarefas");
  await visible("Enviar proposta LMS para TechFlow");
  await snapshot("tasks-desktop");
  console.log(
    "OK: authentication, empty and populated routes, dashboard totals and mobile menu",
  );
  await visit("/contatos/novo");
  await input("name").fill("Cliente E2E");
  await btn("Salvar").click();
  await page.getByRole("link", { name: "Cliente E2E" }).click();
  await input("name").fill("Cliente editado");
  await btn("Salvar").click();
  await page.getByRole("link", { name: "Cliente editado" }).click();
  await input("content").fill("Nota do cliente");
  await btn("Adicionar nota").click();
  await visible("Nota do cliente");
  await btn("Editar nota").click();
  await page.getByLabel("Editar nota").fill("Nota atualizada");
  await btn("Salvar nota").click();
  await visible("Nota atualizada");
  await btn("Excluir nota").click();
  await visible("Notas (0)");
  console.log("OK: contact creation, editing and note lifecycle");
  await visit("/pipeline");
  await btn("Novo lead").click();
  await input("title").fill("Oportunidade E2E");
  await input("contact_id").selectOption({ label: "Cliente editado" });
  await btn("Criar lead").click();
  await page
    .getByLabel("Mover Oportunidade E2E")
    .selectOption({ label: "Em Contato" });
  await page
    .getByRole("region", { name: "Em Contato" })
    .getByText("Oportunidade E2E")
    .click();
  await input("title").fill("Lead editado");
  await btn("Salvar lead").click();
  await visible("Lead editado");
  await page.getByText("Lead editado", { exact: true }).click();
  await page.getByRole("link", { name: "Notas", exact: true }).click();
  await input("content").fill("Nota do lead");
  await btn("Adicionar nota").click();
  await visible("Nota do lead");
  await btn("Excluir nota").click();
  await visible("Notas (0)");
  console.log("OK: lead creation, movement and editing");
  await visit("/tarefas/novo");
  await input("title").fill("Tarefa E2E");
  await input("entity_type").selectOption("lead");
  await input("entity_id").selectOption({ label: "Lead editado" });
  await btn("Salvar").click();
  const row = page.locator("article").filter({ hasText: "Tarefa E2E" });
  await row.getByText(/Lead editado/).waitFor();
  await row.getByRole("link", { name: "Editar" }).click();
  await input("title").fill("Tarefa atualizada");
  await input("status").selectOption("completed");
  await btn("Salvar").click();
  const task = page.locator("article").filter({ hasText: "Tarefa atualizada" });
  await task.getByRole("button", { name: "Excluir" }).click();
  await task.waitFor({ state: "detached" });
  await visit("/pipeline");
  await page.getByText("Lead editado", { exact: true }).click();
  await btn("Excluir").click();
  await page
    .getByText("Lead editado", { exact: true })
    .waitFor({ state: "detached" });
  await visit("/contatos");
  await page
    .getByRole("row")
    .filter({ hasText: "Cliente editado" })
    .getByRole("button", { name: "Excluir" })
    .click();
  await page
    .getByText("Cliente editado", { exact: true })
    .waitFor({ state: "detached" });
  await btn("Sair").click();
  await page.waitForURL("**/login");
  await visit("/dashboard");
  assert.equal(new URL(page.url()).pathname, "/login");
  assert.deepEqual(errors, []);
  console.log(
    "OK: task relationships, edits, cleanup, logout and browser errors",
  );
} catch (error) {
  console.error(
    "Page:",
    page.url(),
    (await page.locator("body").innerText()).slice(0, 450),
    errors,
  );
  throw error;
} finally {
  await browser.close();
}
