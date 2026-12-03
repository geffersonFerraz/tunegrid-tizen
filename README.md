# TuneGrid Tizen (spike)

Spike descartável: o YouTube IFrame API toca num app Tizen de TV Samsung?

Um app empacotado roda em `file://`, não manda `Referer`, e o YouTube responde com erro 153.
Por isso o app é *hosted*: o `.wgt` só tem `config.xml` e ícone, e abre a página servida pelo
GitHub Pages (`docs/`), que tem origem `https://` de verdade.

- `docs/`: GitHub Pages (branch `main`, pasta `/docs`). Na raiz, cópia do site `tunegrid.app`
  (`index.html`, `assets/`, `grade.json`, páginas legais, manifest e ícones), que é o que o app abre.
  `grade.json` vem de `https://tunegrid.app/grade.json` (que não manda CORS) e precisa ser
  atualizado à mão quando a grade mudar.
- `docs/spike/`: a página de diagnóstico do spike (testes 1–7, log lateral).
- `app/`: casca Tizen; `<content src>` aponta para o Pages.

```sh
scripts/build.sh
apps2samsung-cli install build/TuneGridSpike.wgt --tv <ip-da-tv>
```

Mudanças só em `docs/` não exigem reinstalar o app: basta o push e o deploy do Pages.
