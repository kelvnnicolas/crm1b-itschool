import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || undefined,
});
const page = await browser.newPage();
page.setDefaultTimeout(4500);
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
await page.route("**/*", async (route) => {
  const url = new URL(route.request().url());
  if (url.host !== "preview.test") return route.abort();
  const file = url.pathname.slice(1);
  if (
    !/^(?:(?:dashboard|contatos|pipeline_kanban)(?:_skeuomorphic)?\/code\.html|interacoes\.js)$/.test(
      file,
    )
  )
    return route.abort();
  return route.fulfill({ path: "docs/prototipos/" + file });
});
await page.addInitScript(() => {
  window.tailwind = {};
});
try {
  for (const style of ["", "_skeuomorphic"]) {
    async function open(name) {
      await page.goto("http://preview.test/" + name + style + "/code.html");
      assert.ok(await page.title());
      assert.equal(await page.locator('a[href="#"],img:not([alt])').count(), 0);
    }
    await open("dashboard");
    await page.locator("#quickTaskTrigger").click();
    const task = "Revisar <b>contrato</b>";
    await page.locator("#quickTaskInput").fill(task);
    await page.locator("#saveQuickTask").click();
    await page.getByText(task, { exact: true }).waitFor();
    const download = page.waitForEvent("download");
    await page.locator("#exportReportBtn").click();
    assert.ok(
      (await readFile(await (await download).path(), "utf8")).includes(task),
    );
    await open("contatos");
    await page.locator("#campo-0").fill("Contato Modelo");
    await page.locator("#campo-1").fill("contato@example.test");
    await page.locator("#save-demo").click();
    await page.reload();
    await page.getByText("Contato Modelo · contato@example.test").waitFor();
    await page
      .getByRole("button", { name: "Remover", exact: true })
      .first()
      .click();
    await open("pipeline_kanban");
    const titles = page.locator("main h4");
    assert.ok((await titles.count()) >= 2);
    for (const index of [0, 1, 0]) {
      const title = titles.nth(index);
      await title.click();
      assert.equal(
        (await page.locator("#deal-drawer h3").textContent()).trim(),
        (await title.textContent()).trim(),
      );
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "OK: 6 prototype screens, contact persistence, task text, CSV and deal selection.",
  );
} finally {
  await browser.close();
}
