import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { pathToFileURL } from "node:url";

const modulePath = process.env.PLAYWRIGHT_MODULE;
const { chromium } = await import(modulePath ? pathToFileURL(modulePath).href : "playwright");
const root = resolve(".");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

test("隔離したブラウザで作成・達成・切替・再読み込みを確認する", async () => {
  const server = createServer(async (req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    const file = resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!file.startsWith(root + sep)) { res.writeHead(404).end(); return; }
    try {
      const data = await readFile(file);
      res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" }).end(data);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  let browser;
  try {
    browser = await chromium.launch(process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {});
    const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const url = `http://127.0.0.1:${server.address().port}/`;
    await page.goto(url);
    await page.getByRole("button", { name: "習慣をつくる" }).click();
    await page.getByLabel("習慣の名前").fill("朝の読書");
    await page.getByRole("button", { name: "追加", exact: true }).click();
    await page.getByLabel("習慣の名前").fill("散歩");
    await page.getByRole("button", { name: "追加", exact: true }).click();
    await page.getByRole("button", { name: "キャンセルしてホームに戻る" }).click();
    await page.getByRole("button", { name: "今日を達成" }).click();
    assert.ok(await page.getByRole("button", { name: "今日は達成済み" }).isDisabled());
    await page.getByRole("button", { name: "習慣", exact: true }).click();
    const row = page.locator("li").filter({ hasText: "朝の読書" });
    await row.getByRole("button", { name: "この習慣に切り替える" }).click();
    await page.reload();
    assert.equal(await page.locator("#habit-name").textContent(), "朝の読書");
    await page.getByRole("button", { name: "習慣", exact: true }).click();
    await page.locator("li").filter({ hasText: "朝の読書" }).getByRole("button", { name: "名前を編集" }).click();
    await page.getByLabel("習慣の名前").fill("朝の読書を変更");
    await page.getByRole("button", { name: "キャンセル", exact: true }).click();
    assert.equal(await page.locator("li").filter({ hasText: "朝の読書" }).count(), 1);
    for (let i = 0; i < 2; i++) {
      await page.getByRole("button", { name: "削除", exact: true }).first().click();
      await page.getByRole("button", { name: "削除する", exact: true }).click();
    }
    await page.reload();
    await page.getByRole("button", { name: "習慣", exact: true }).click();
    assert.ok(await page.getByText("まだ習慣がありません。最初の習慣を追加しましょう！").isVisible());
    await page.getByRole("button", { name: "設定", exact: true }).click();
    assert.equal(await page.evaluate(() => document.activeElement?.tagName), "H1");
    const reset = page.getByRole("button", { name: "保存データを初期化" });
    await reset.click();
    await page.getByRole("button", { name: "キャンセル", exact: true }).click();
    assert.equal(await page.evaluate(() => document.activeElement?.id), "reset-data");
    await page.getByRole("button", { name: "習慣", exact: true }).click();
    await page.getByRole("button", { name: "習慣をつくる" }).click();
    const input = page.getByLabel("習慣の名前");
    await input.fill("   ");
    await page.getByRole("button", { name: "追加", exact: true }).click();
    assert.equal(await input.getAttribute("aria-invalid"), "true");
    await input.fill("長".repeat(50));
    assert.equal(await input.getAttribute("aria-invalid"), null);
    await input.press("Enter");
    const second = await context.newPage();
    await second.goto(url);
    await second.getByRole("button", { name: "今日を達成" }).click();
    await page.waitForFunction(() => document.querySelector("#added-habits li") !== null);
    await page.getByRole("button", { name: "キャンセルしてホームに戻る" }).click();
    await page.waitForFunction(() => document.querySelector("#status")?.textContent === "達成済み");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 375));
    await second.close();
    assert.deepEqual(errors, []);
    await context.close();
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
});
