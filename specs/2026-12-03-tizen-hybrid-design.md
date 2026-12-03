# TuneGrid na TV: app híbrido (layout no .wgt, player no Pages)

## Por quê

As teclas do controle remoto precisam funcionar no app. Hoje o app é *hosted*: o `.wgt` abre
`https://geffersonferraz.github.io/tunegrid-tizen/`, e não há garantia de que a API
`tizen.tvinputdevice` (necessária para receber ⏯, teclas coloridas e números) exista numa página
remota. Num app empacotado ela existe.

Empacotar o site inteiro traz de volta o erro 153 do YouTube (página em `file://`, sem `Referer`).
Por isso só o player continua no Pages.

## Objetivos

- Todas as teclas do controle que o site já mapeia chegam ao app: CH▲▼, ⏯, 0–9, 🔴🟢🟡🔵, Legenda,
  setas, OK e Voltar.
- O foco não fica preso no player do YouTube: depois de qualquer interação, as teclas voltam ao TuneGrid.
- O vídeo toca sem erro 153, com a mesma sincronização "ao vivo" de hoje.
- A grade continua atualizada sem reinstalar o app.

## Fora do escopo

- Redesenhar a interface para TV (já existe o modo TV).
- Publicar na loja da Samsung.
- Funcionar sem internet: o player e a grade continuam vindo da rede.

## Anti-objetivos

- Duplicar o `app.js` numa versão "TV" separada que diverge do site.
- Mudar o comportamento do site para quem acessa pelo navegador (`https://`).

## Caminhos considerados

| Caminho | Prós | Contras |
|---|---|---|
| A. Manter hosted e corrigir o foco | Pouco trabalho | Sem garantia da API Tizen: cores, números e ⏯ podem continuar mudos |
| **B. Híbrido (escolhido)** | API Tizen garantida; layout local abre rápido | Player passa a ser comandado por mensagens |

Escolhido por você: **B**.

## Como funciona

```
.wgt (file://)                                  GitHub Pages (https://)
┌──────────────────────────────────────┐        ┌────────────────────────────┐
│ index.html + assets/app.js (o site)  │        │ player.html                │
│ assets/yt-bridge.js  ── imita ──▶ YT │ ─msg─▶ │  YT.Player oficial         │
│   window.YT.Player / PlayerState     │ ◀─msg─ │  envia estado a cada 250ms │
│ tizen.tvinputdevice.registerKey(...) │        │  e em cada evento          │
└──────────────────────────────────────┘        └────────────────────────────┘
```

1. **Um código só.** `docs/` continua sendo a fonte do site. O `app.js` detecta que roda empacotado
   (`location.protocol === "file:"`) e então:
   - carrega `assets/yt-bridge.js` em vez de `https://www.youtube.com/iframe_api`;
   - busca a grade em `https://geffersonferraz.github.io/tunegrid-tizen/grade.json`, com a cópia
     empacotada como reserva se a rede falhar.

   No navegador (`https://`) nada muda.
2. **`yt-bridge.js`** define `window.YT.Player` e `YT.PlayerState` com a mesma interface que o
   `app.js` já usa: `loadVideoById`, `playVideo`, `pauseVideo`, `stopVideo`, `seekTo`, `mute`,
   `unMute`, `setVolume`, `loadModule`, `unloadModule`, `setOption`, mais as leituras `getPlayerState`,
   `getCurrentTime`, `getDuration`, `isMuted`, `getVideoData` e `getOption`. Ele troca `#yt-player`
   por um iframe de `player.html`. Os comandos vão por `postMessage`; as leituras respondem na hora
   com a última foto do estado que o player mandou. Repassa `onReady`, `onStateChange({data})` e
   `onError({data})`.
3. **`docs/player.html`** cria o `YT.Player` oficial com os `playerVars` e o `host` recebidos (com
   `youtube-nocookie.com` no Modo Infantil, como hoje), executa os comandos e devolve o estado e os
   eventos. Só aceita mensagens da janela que o contém (`event.source === parent`).
4. **Foco:** o iframe do player fica fora da navegação (`tabindex="-1"`). Se o foco entrar nele, o
   app o traz de volta para a página.
5. **Pacote:** `scripts/build.sh` monta o `.wgt` com `app/config.xml` (`<content src="index.html"/>`)
   e os arquivos do site: `index.html`, `assets/`, `grade.json`, páginas legais, `tv-check.html` e
   `3pc.html`. Ficam de fora `spike/` e `player.html`, que roda no Pages.

## Decisões minhas (para você conferir)

- A grade vem do Pages quando há rede, e a cópia empacotada é só reserva.
- O estado é enviado a cada 250 ms, suficiente para a barra de progresso e a sincronização.
- A versão do `config.xml` passa para `0.1.0`; o package ID (`TGSpike001`) continua o mesmo, para
  atualizar o app já instalado.
- Para testar no computador: abrir o pacote em `file://` no Chrome com `?modo=tv`, com
  `player.html` servido localmente.

## Fica a critério de quem implementa

- O formato exato das mensagens entre o app e o `player.html`.
- Como trazer o foco de volta (evento `blur` da janela, ou checagem periódica).
