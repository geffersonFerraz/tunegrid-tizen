# App de TV híbrido: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `.wgt` com o layout do site empacotado, teclas do controle registradas pela API Tizen e o
player do YouTube rodando em `player.html` no GitHub Pages.

**Architecture:** O `app.js` detecta `file:` e carrega `assets/yt-bridge.js`, que imita
`window.YT` e comanda `docs/player.html` por `postMessage`. `scripts/build.sh` empacota `docs/`.

**Tech Stack:** HTML/JS sem build (ES2015+ como o `app.js`), Tizen web app, GitHub Pages, testes
de ponta a ponta com Chrome headless via CDP (Node 24, sem dependências).

**Spec:** `specs/2026-12-03-tizen-hybrid-design.md`

## Global Constraints

- URL do player: `https://geffersonferraz.github.io/tunegrid-tizen/player.html`.
- URL da grade empacotada: `https://geffersonferraz.github.io/tunegrid-tizen/grade.json`, com reserva em `./grade.json`.
- Estado do player enviado a cada 250 ms e em cada evento.
- `player.html` só aceita mensagens de `event.source === parent`.
- No navegador (`https:`) o site se comporta exatamente como antes.
- `config.xml`: `<content src="index.html"/>`, versão `0.1.0`, package `TGSpike001`.

## Review Focus

- Comando chamado antes do `onReady` (por exemplo, `loadVideoById` logo após `new YT.Player`): enfileirar e enviar quando o player estiver pronto.
- Leituras antes da primeira foto de estado: `getPlayerState()` devolve `-1`, `getCurrentTime()` e `getDuration()` devolvem `0`, `isMuted()` devolve `true`.
- Foco dentro do iframe do player: as setas e o OK voltam a funcionar no TuneGrid em até 300 ms.
- Grade do Pages fora do ar: o app usa a cópia empacotada.
- Modo Infantil: `host` `youtube-nocookie.com` repassado ao `player.html`.

---

### Task 1: `player.html` e `yt-bridge.js`

**Files:**
- Create: `docs/player.html`, `docs/assets/yt-bridge.js`
- Test: `tests/bridge.test.mjs` (CDP: abre uma página de teste em `file://` que usa o bridge, com `player.html` servido em `http://127.0.0.1:8765`)

**Interfaces:**
- Produces: `window.YT = { Player, PlayerState: { UNSTARTED:-1, ENDED:0, PLAYING:1, PAUSED:2, BUFFERING:3, CUED:5 } }`; `new YT.Player(elementId, { width, height, videoId, host, playerVars, events:{onReady,onStateChange,onError} })`; chama `window.onYouTubeIframeAPIReady()` ao carregar. `window.TUNEGRID_PLAYER_URL` substitui a URL do player (usado só nos testes).
- Mensagens app→player: `{tg:"init", config}` e `{tg:"call", method, args}`. Player→app: `{tg:"ready"}`, `{tg:"state", state:{playerState,currentTime,duration,muted,videoData,options}}`, `{tg:"event", name:"onStateChange"|"onError", data}`.
- `options`: `{ "captions:tracklist": [...], "cc:tracklist": [...] }`, lido por `getOption(mod, "tracklist")`.

- [ ] Teste: cria o player com `videoId`, espera `onReady`, depois `getPlayerState()` passa a 1 (PLAYING) ou 3, `getCurrentTime() > 0` após 4 s, `mute()` reflete em `isMuted() === true`; um `loadVideoById` chamado antes do `onReady` é aplicado.
- [ ] Rodar e ver falhar (arquivos inexistentes).
- [ ] Implementar os dois arquivos (iframe `tabindex="-1"`, `allow="autoplay; encrypted-media"`, fila de comandos até o `ready`).
- [ ] Rodar e ver passar. Commit.

### Task 2: Modo empacotado no `app.js` e foco

**Files:**
- Modify: `docs/assets/app.js` (`initApp`, carga da grade, bloco "App de TV")
- Test: `tests/packaged.test.mjs` (CDP, `file://…/build/wgt/index.html?modo=tv`)

**Interfaces:**
- Consumes: `assets/yt-bridge.js` (Task 1).
- Produces: `const IS_PACKAGED = location.protocol === "file:"`; `GRADE_URLS = IS_PACKAGED ? [PAGES + "grade.json", "./grade.json"] : ["./grade.json"]`.

- [ ] Teste: em `file://` o vídeo começa a tocar (estado 1 ou 3) e o canal aparece; com o foco forçado no iframe do player, um `ArrowDown` sintético não chega, mas em até 300 ms `document.activeElement` deixa de ser o iframe; com o Pages bloqueado (`Network.setBlockedURLs`), a grade vem da cópia empacotada.
- [ ] Rodar e ver falhar.
- [ ] Implementar: no `file:`, script `./assets/yt-bridge.js` em vez de `iframe_api`; grade com reserva; `window.blur` → `setTimeout(…, 0)` tira o foco do iframe e o devolve ao último elemento focado (ou ao `body`).
- [ ] Rodar e ver passar; rodar o teste antigo do modo TV em `https://` local para conferir que nada mudou. Commit.

### Task 3: Pacote e publicação

**Files:**
- Modify: `app/config.xml`, `scripts/build.sh`, `README.md`

- [ ] `build.sh` copia para `build/wgt/`: `app/config.xml`, `app/icon.png`, `docs/index.html`, `docs/assets/`, `docs/grade.json`, `docs/privacidade.html`, `docs/termos.html`, `docs/manifest.webmanifest`, `docs/tv-check.html`, `docs/3pc.html`; zipa como `build/TuneGridSpike.wgt`.
- [ ] Conferir com `unzip -l`: tem `index.html` e `assets/yt-bridge.js`; não tem `player.html` nem `spike/`.
- [ ] Rodar os testes das Tasks 1 e 2 contra `build/wgt/`.
- [ ] Commit, push e confirmar que `player.html` responde 200 no Pages.
