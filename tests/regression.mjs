import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { readFile, stat, mkdir, readdir } from "node:fs/promises";
import { resolve, extname } from "node:path";
import assert from "node:assert/strict";

const baseline = process.env.BASELINE_DIR;
const builtFiles=await readdir('dist',{recursive:true});
assert.deepEqual(builtFiles.filter(file=>file.endsWith('.html')),['index.html']);
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".gif": "image/gif",
  ".woff2": "font/woff2",
};
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if(url.pathname==='/favicon.ico'){res.writeHead(204).end();return;}
  const isBaseline =
    url.pathname.startsWith("/baseline/") ||
    (!url.pathname.startsWith("/current/") &&
      req.headers.referer?.includes("/baseline/"));
  const base = isBaseline && baseline ? resolve(baseline) : resolve("dist");
  const path = resolve(
    base,
    "." +
      url.pathname
        .replace(/^\/(baseline|current)/, "")
        .replace(/\/$/, "/index.html"),
  );
  if (!path.startsWith(base + "/")) {
    res.writeHead(403).end();
    return;
  }
  try {
    if (!(await stat(path)).isFile()) throw Error();
    res.setHeader(
      "Content-Type",
      types[extname(path)] || "application/octet-stream",
    );
    res.end(await readFile(path));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const errors = [];
async function dialogShots(page) {
  const shots = [];
  for (const route of [
    ["pc"],
    ["pc", "work", "intern"],
    ["note", "education"],
    ["note", "skills"],
    ["art", "moments"],
    ["art", "interweave"],
    ["sofa", "chat-busy"],
    ["book"],
    ["map"],
  ]) {
    await page.locator(`[data-id="${route[0]}"]`).click();
    for (const id of route.slice(1))
      await page.locator(`#content [data-go="${id}"]`).click();
    await page
      .locator("#content img")
      .evaluateAll((imgs) =>
        Promise.all(imgs.map((i) => {i.loading='eager';return i.decode();})),
      );
    await page.mouse.move(0, 0);
    shots.push(await page.screenshot());
    await page.locator(".exit").click();
  }
  return shots;
}
try {
  await mkdir("test-results", { recursive: true });
  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({ viewport });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on('console', message=>{if(message.type()==='error')errors.push(message.text());});
    await page.goto(origin + "/current/");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2800);
    assert.equal(await page.locator(".hit").count(), 11);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    const currentShot = await page.screenshot({
      path: `test-results/room-${viewport.width}.png`,
    });
    const currentDialogs = baseline ? await dialogShots(page) : [];
    if (!baseline) {
      const actor = page.locator('[data-id=girl]');
      const start = await actor.boundingBox();
      await page.keyboard.down("w");
      await page.waitForSelector('[data-id=lamp].near',{timeout:2500});
      await page.keyboard.up("w");
      assert.ok((await actor.boundingBox()).y < start.y);
      await page.keyboard.press("f");
      assert.equal(await page.locator(".room.night").count(),1);
      await page.keyboard.press("f");
      await page.keyboard.down("s");
      await page.waitForTimeout(920);
      await page.keyboard.up("s");
      await page.keyboard.down("a");
      await page.waitForTimeout(2000);
      await page.keyboard.up("a");
      assert.ok((await actor.boundingBox()).x < start.x);
      await page.keyboard.down("d");
      await page.waitForTimeout(300);
      await page.keyboard.up("d");
      await page.keyboard.down("w");
      await page.waitForTimeout(850);
      await page.keyboard.up("w");
      await page.keyboard.press("f");
      assert.ok(await page.locator("dialog").isVisible());
      const paused=await actor.boundingBox();
      await page.keyboard.press("d");
      assert.deepEqual(await actor.boundingBox(),paused);
      await page.keyboard.press("Escape");
      await page.reload();
      await page.waitForTimeout(2800);
    }
    const templates = await page
      .locator("template")
      .evaluateAll((ts) =>
        ts.map((t) => ({
          id: t.id,
          title: t.dataset.title,
          text: t.content.textContent.replace(/\s+/g, "").trim(),
          images: [...t.content.querySelectorAll("img")].map((i) => [
            i.getAttribute("src"),
            i.alt,
          ]),
          links: [...t.content.querySelectorAll("a")].map((a) =>
            a.getAttribute("href"),
          ),
        })),
      );
    assert.equal(new Set(templates.map((t) => t.id)).size, templates.length);
    const ids = new Set(templates.map((t) => t.id));
    const targets = await page
      .locator("template")
      .evaluateAll((ts) =>
        ts.flatMap((t) =>
          [...t.content.querySelectorAll("[data-go]")].map((b) => b.dataset.go),
        ),
      );
    for (const target of targets) assert.ok(ids.has(target), target);
    const assets = new Set(
      templates
        .flatMap((t) => [...t.images.map((i) => i[0]), ...t.links])
        .filter((s) => s.startsWith("/")),
    );
    for (const asset of assets)
      assert.equal(
        (await page.request.get(origin + asset)).status(),
        200,
        asset,
      );
    // Exercise every menu and leaf via the same delegated click handlers as visitors.
    const walk = async () => {
      const buttons = await page
        .locator("#content [data-go]")
        .evaluateAll((bs) => bs.map((b) => b.dataset.go));
      for (const target of buttons) {
        await page.locator(`#content [data-go="${target}"]`).click();
        assert.ok(await page.locator("dialog").isVisible());
        await page.locator('#content img').evaluateAll(imgs=>Promise.all(imgs.map(i=>{i.loading='eager';return i.decode();})));
        await walk();
        await page.locator("#content .back").click();
      }
    };
    for (const id of ["pc", "note", "art", "shelf", "sofa"]) {
      await page.locator(`[data-id="${id}"]`).click();
      await walk();
      await page.locator(".exit").click();
    }
    for (const id of ["book", "city", "coffee", "map"]) {
      await page.locator(`[data-id="${id}"]`).click();
      assert.ok(await page.locator("#heading").textContent());
      await page.keyboard.press("Escape");
    }
    await page.locator('[data-id="girl"]').click();
    assert.ok((await page.locator(".speech").textContent()).includes("Judy"));
    await page.locator(".next").click();
    assert.ok(
      (await page.locator(".speech").textContent()).includes("四处看看"),
    );
    await page.locator(".next").click();
    assert.equal(await page.locator("dialog").isVisible(), false);
    await page.locator('[data-id="lamp"]').click();
    assert.equal(
      await page
        .locator(".room")
        .evaluate((e) => e.classList.contains("night")),
      true,
    );
    await page.locator('[data-id="lamp"]').click();
    await page.locator('[data-id="pc"]').click();
    await page.keyboard.press("ArrowDown");
    assert.equal(
      await page.evaluate(() => document.activeElement.dataset.go),
      "contact",
    );
    await page.keyboard.press("Escape");
    if (baseline) {
      await page.goto(origin + "/baseline/");
      const original = await page
        .locator("template")
        .evaluateAll((ts) =>
          ts
            .filter((t) => t.id !== "performance-and-visuals")
            .map((t) => ({
              id: t.id,
              title: t.dataset.title,
              text: t.content.textContent.replace(/\s+/g, "").trim(),
              images: [...t.content.querySelectorAll("img")].map((i) => [
                i.getAttribute("src"),
                i.alt,
              ]),
              links: [...t.content.querySelectorAll("a")].map((a) =>
                a.getAttribute("href"),
              ),
            })),
        );
      assert.deepEqual(
        templates.sort((a, b) => a.id.localeCompare(b.id)),
        original.sort((a, b) => a.id.localeCompare(b.id)),
      );
    }
    if (baseline) {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(2800);
      const baselineShot = await page.screenshot({
        path: `test-results/baseline-${viewport.width}.png`,
      });
      assert.ok(
        currentShot.equals(baselineShot),
        "room screenshot pixels changed",
      );
    }
    if (baseline) {
      const originalDialogs = await dialogShots(page);
      for (let i = 0; i < currentDialogs.length; i++)
        assert.ok(
          currentDialogs[i].equals(originalDialogs[i]),
          `dialog screenshot changed: ${i} at ${viewport.width}px`,
        );
    }
    console.log(
      `PASS ${viewport.width}px: ${templates.length} templates, all menus/dialogues/assets and lamp/keyboard${baseline ? '; baseline room and nine dialog screenshots identical' : ''}`,
    );
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log("PASS no browser errors");
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
}
