// Task 2: app empacotado (file://) toca pelo bridge, devolve o foco ao app e tem grade de reserva.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { execFileSync } from "node:child_process";
import { launch, serve, sleep } from "./cdp.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const PAGES = "http://127.0.0.1:8765/";
execFileSync(join(root, "scripts", "build.sh"), { stdio: "ignore" });
const appUrl = "file://" + join(root, "build", "wgt", "index.html") + "?modo=tv";

async function openApp({ blockPages = false } = {}) {
  const b = await launch();
  // Em vez do Pages de verdade, o docs/ local (o player.html ainda pode não estar publicado).
  await b.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `window.TUNEGRID_PAGES_BASE = ${JSON.stringify(PAGES)}; window.TUNEGRID_PLAYER_URL = ${JSON.stringify(PAGES + "player.html")};`
  });
  if (blockPages) await b.send("Network.setBlockedURLs", { urls: [PAGES + "grade.json*"] });
  await b.navigate(appUrl);
  return b;
}

test("empacotado: toca pelo bridge e o foco volta do player para o app", { timeout: 120000 }, async () => {
  const srv = await serve(join(root, "docs"));
  const b = await openApp();
  try {
    assert.ok(await b.waitFor("document.body.classList.contains('is-tv-mode')", 10000), "modo TV");
    assert.ok(await b.waitFor("!!document.querySelector('script[src*=\"yt-bridge.js\"]')", 10000), "carrega o bridge");
    assert.equal(await b.evaluate("!!document.querySelector('script[src*=\"youtube.com/iframe_api\"]')"), false, "não carrega o iframe_api no topo");
    assert.ok(await b.waitFor("document.getElementById('yt-player').tagName === 'IFRAME' && document.getElementById('yt-player').src.includes('player.html')", 20000), "iframe do player.html");
    assert.ok(await b.waitFor("/CH \\d+/.test(document.getElementById('ch-chip').textContent)", 20000), "canal sintonizado");
    assert.ok(await b.waitFor("document.querySelector('.live-badge') && !document.getElementById('live-badge').classList.contains('paused') && document.getElementById('progress-fill').style.width !== ''", 30000), "ao vivo com progresso");

    // Foco preso no player: deve voltar para o app.
    await b.evaluate("document.getElementById('fs-btn').focus(), true");
    await b.evaluate("document.getElementById('yt-player').focus(), true");
    await sleep(300);
    assert.notEqual(await b.evaluate("document.activeElement.tagName"), "IFRAME", "foco saiu do iframe");
    assert.equal(await b.evaluate("document.activeElement.id"), "fs-btn", "foco voltou ao último elemento do app");

    // Tecla que chega no player.html é repassada ao app (CH▲ = 427).
    const before = await b.evaluate("document.getElementById('ch-chip').textContent");
    await b.evaluate(`(function () {
      const ev = new MessageEvent('message', { data: { tg: 'key', key: 'ChannelUp', keyCode: 427 }, source: document.getElementById('yt-player').contentWindow });
      window.dispatchEvent(ev); return true; })()`);
    assert.ok(await b.waitFor(`document.getElementById('ch-chip').textContent !== ${JSON.stringify(before)}`, 5000), "CH▲ vindo do player trocou o canal");
  } finally {
    b.close(); srv.close(); await sleep(500);
  }
});

test("empacotado: sem o Pages, usa a grade que vai no pacote", { timeout: 60000 }, async () => {
  const srv = await serve(join(root, "docs"));
  const b = await openApp({ blockPages: true });
  try {
    assert.ok(await b.waitFor("document.querySelectorAll('.channel-row-label').length > 10", 20000), "grade renderizada a partir da cópia local");
  } finally {
    b.close(); srv.close(); await sleep(500);
  }
});

test("empacotado: links de volta ao TuneGrid abrem o index.html (pasta dá ERR_ACCESS_DENIED)", { timeout: 60000 }, async () => {
  const srv = await serve(join(root, "docs"));
  const b = await openApp();
  const base = "file://" + join(root, "build", "wgt") + "/";
  try {
    await b.navigate(base + "tv-check.html");
    assert.ok(await b.waitFor("!!document.getElementById('btn-back')", 10000));
    await b.evaluate("document.getElementById('btn-back').click(), true");
    assert.ok(await b.waitFor("location.pathname.endsWith('/index.html') && !!document.getElementById('tv-frame')", 10000), "Voltar ao TuneGrid abre o index.html");

    for (const page of ["privacidade.html", "termos.html"]) {
      await b.navigate(base + page);
      assert.ok(await b.waitFor("document.readyState === 'complete'", 10000));
      const hrefs = await b.evaluate("Array.from(document.querySelectorAll('a.brand, a.back')).map(a => a.getAttribute('href'))");
      assert.ok(hrefs.length > 0 && hrefs.every((h) => h.startsWith("./index.html")), page + ": " + hrefs.join(", "));
    }
  } finally {
    b.close(); srv.close(); await sleep(500);
  }
});

test("empacotado: CH▼ desce na grade e CH▲ sobe", { timeout: 60000 }, async () => {
  const srv = await serve(join(root, "docs"));
  const b = await openApp();
  const chip = "document.getElementById('ch-chip').textContent.match(/CH (\\d+)/)[1]";
  const rowIndex = `Array.from(document.querySelectorAll('.channel-row-label')).findIndex(r => r.classList.contains('active'))`;
  const press = (key, code) => b.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: '${key}', keyCode: ${code}, bubbles: true })), true`);
  try {
    assert.ok(await b.waitFor(`/CH \\d+/.test(document.getElementById('ch-chip').textContent) && ${rowIndex} >= 0`, 20000));
    // Começa num canal do meio, para poder subir e descer.
    await b.evaluate("document.querySelectorAll('.channel-row-label')[5].querySelector('.channel-row-main, button, [role=button]').click(), true");
    assert.ok(await b.waitFor(`${rowIndex} === 5`, 5000), "começou na linha 5");
    await press("ChannelDown", 428);
    assert.ok(await b.waitFor(`${rowIndex} === 6`, 5000), "CH▼ foi para a linha de baixo");
    await press("ChannelUp", 427);
    assert.ok(await b.waitFor(`${rowIndex} === 5`, 5000), "CH▲ voltou para a linha de cima");
  } finally {
    b.close(); srv.close(); await sleep(500);
  }
});
