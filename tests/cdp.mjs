// Auxiliar mínimo para testes de ponta a ponta: Chrome headless via DevTools Protocol, sem dependências.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch({ port = 9477 } = {}) {
  const profile = mkdtempSync(join(process.env.TMPDIR || tmpdir(), "tg-chrome-"));
  const chrome = spawn("google-chrome", ["--headless=new", `--remote-debugging-port=${port}`, "--window-size=1920,1080",
    "--autoplay-policy=no-user-gesture-required", "--allow-file-access-from-files", `--user-data-dir=${profile}`, "about:blank"],
    { stdio: "ignore" });
  let ws;
  for (let i = 0; i < 120 && !ws; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const page = targets.find((t) => t.type === "page");
      if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
    } catch { await sleep(250); }
  }
  if (!ws) throw new Error("Chrome não abriu a porta de depuração");
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
  });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || "erro na página");
    return r.result?.result?.value;
  };
  const waitFor = async (expression, timeoutMs = 20000) => {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      try { if (await evaluate(expression)) return true; } catch {}
      await sleep(200);
    }
    return false;
  };
  const close = () => { try { ws.close(); } catch {} chrome.kill(); setTimeout(() => rmSync(profile, { recursive: true, force: true }), 1500); };
  await send("Page.enable");
  await send("Network.enable");
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  return { send, evaluate, waitFor, close, navigate: (url) => send("Page.navigate", { url }) };
}

// Servidor estático (python http.server) para servir docs/ como se fosse o Pages.
export async function serve(dir, port = 8765) {
  const srv = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1"], { cwd: dir, stdio: "ignore" });
  for (let i = 0; i < 40; i++) {
    try { await fetch(`http://127.0.0.1:${port}/`); return { close: () => srv.kill() }; } catch { await sleep(150); }
  }
  srv.kill();
  throw new Error("servidor local não subiu");
}
