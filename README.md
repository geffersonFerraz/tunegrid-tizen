# TuneGrid Tizen

App de TV Samsung (Tizen) do TuneGrid: a grade de canais do site `tunegrid.app`, com o player do
YouTube, controlado pelo controle remoto.

## Como funciona

O app é **híbrido**:

- **O layout vai dentro do `.wgt`** (`docs/index.html`, `docs/assets/`, `docs/grade.json`…). Rodando
  empacotado, a API `tizen.tvinputdevice` existe e o app recebe ⏯, as teclas coloridas e os números.
- **O player do YouTube fica no GitHub Pages** (`docs/player.html`). Uma página em `file://` não
  manda `Referer`, e o YouTube recusa o embed com o erro 153. No pacote, `assets/yt-bridge.js` faz
  o papel do `iframe_api` oficial: imita `window.YT.Player` e repassa os comandos ao `player.html`
  por `postMessage`.
- **A grade** vem do Pages (`grade.json`), com a cópia do pacote como reserva.

O mesmo `docs/` também é publicado no Pages como site. No navegador (`https://`) ele funciona como
o site original, sem o bridge.

Desenho e plano: `specs/2026-12-03-tizen-hybrid-design.md` e `specs/2026-12-03-tizen-hybrid-plan.md`.

## Pastas

- `docs/`: o site (GitHub Pages, branch `main`, pasta `/docs`) e a fonte do layout do app.
  - `player.html`: player do YouTube usado pelo app empacotado.
  - `tv-check.html` e `3pc.html`: diagnóstico do login do YouTube (cookies).
  - `spike/`: a página de testes do primeiro spike.
- `app/`: `config.xml` e ícone do app Tizen.
- `tests/`: testes de ponta a ponta com o Chrome headless (Node 18+, sem dependências).
- `specs/`: desenho e plano.

## Build, testes e instalação

```sh
scripts/build.sh                                        # monta build/wgt/ e build/TuneGridSpike.wgt
node --test --test-concurrency=1 tests/*.test.mjs       # precisa do google-chrome
apps2samsung-cli install build/TuneGridSpike.wgt --tv <ip-da-tv>
```

O `.wgt` vai sem assinatura: o Apps2Samsung assina ao instalar. O package ID tem que ter
exatamente 10 caracteres (`TGSpike001`).

**Quando reinstalar:** mudanças no layout (`docs/index.html`, `docs/assets/`) só chegam à TV com
um novo `.wgt`. Mudanças em `docs/player.html` e `docs/grade.json` chegam pelo Pages, sem
reinstalar.

`grade.json` é uma cópia de `https://tunegrid.app/grade.json`, que não manda CORS, e precisa ser
atualizado à mão.
