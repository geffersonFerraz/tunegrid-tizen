// Task 1: yt-bridge.js imita window.YT e comanda docs/player.html por postMessage.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { launch, serve, sleep } from "./cdp.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const docs = join(here, "..", "docs");

test("bridge: player toca, leituras síncronas e comandos enfileirados", { timeout: 90000 }, async () => {
  const srv = await serve(docs);
  const b = await launch();
  try {
    await b.navigate("file://" + join(here, "fixtures", "bridge-page.html"));
    assert.ok(await b.waitFor("window.YT && YT.PlayerState && YT.PlayerState.PLAYING === 1", 5000), "window.YT definido");
    assert.equal(await b.evaluate("__r.stateBeforeReady"), -1);
    assert.equal(await b.evaluate("__r.timeBeforeReady"), 0);
    assert.ok(await b.waitFor("__r.ready", 30000), "onReady chamado");
    assert.equal(await b.evaluate("__r.readyTargetOk"), true, "onReady recebe { target: player }");
    assert.equal(await b.evaluate("document.getElementById('yt-player').tagName"), "IFRAME", "elemento trocado por iframe com o mesmo id");
    assert.equal(await b.evaluate("document.getElementById('yt-player').getAttribute('tabindex')"), "-1");
    assert.ok(await b.waitFor("__r.states.includes(1)", 20000), "onStateChange recebeu PLAYING");
    assert.ok(await b.waitFor("player.getCurrentTime() > 30.5", 20000), "o tempo avança a partir de 30 s (loadVideoById enfileirado antes do ready)");
    assert.ok(await b.evaluate("player.getDuration() > 0"));
    assert.equal(await b.evaluate("(player.getVideoData() || {}).video_id"), "M7lc1UVf-VE");
    await b.evaluate("player.unMute(), true");
    assert.equal(await b.evaluate("player.isMuted()"), false, "unMute reflete na hora");
    await b.evaluate("player.mute(), true");
    assert.equal(await b.evaluate("player.isMuted()"), true, "mute reflete na hora");
    await b.evaluate("player.pauseVideo(), true");
    assert.equal(await b.evaluate("player.getPlayerState()"), 2, "pauseVideo reflete na hora");
    assert.ok(await b.waitFor("__r.states.includes(2)", 10000), "onStateChange recebeu PAUSED do player");
    await sleep(600);
    assert.equal(await b.evaluate("player.getPlayerState()"), 2, "fotos seguintes confirmam a pausa");
    assert.deepEqual(await b.evaluate("__r.errors"), []);
  } finally {
    b.close();
    srv.close();
    await sleep(500);
  }
});
