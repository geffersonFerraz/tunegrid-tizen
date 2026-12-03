# TuneGrid Tizen (spike)

Spike descartável: o YouTube IFrame API toca num app Tizen de TV Samsung?

Um app empacotado roda em `file://`, não manda `Referer`, e o YouTube responde com erro 153.
Por isso o app é *hosted*: o `.wgt` só tem `config.xml` e ícone, e abre a página servida pelo
GitHub Pages (`docs/`), que tem origem `https://` de verdade.

- `docs/`: a página (GitHub Pages, branch `main`, pasta `/docs`). `grade.json` é uma cópia de
  `https://tunegrid.app/grade.json`, que não manda CORS.
- `app/`: casca Tizen; `<content src>` aponta para o Pages.

```sh
scripts/build.sh
apps2samsung-cli install build/TuneGridSpike.wgt --tv <ip-da-tv>
```

Mudanças só em `docs/` não exigem reinstalar o app: basta o push e o deploy do Pages.
