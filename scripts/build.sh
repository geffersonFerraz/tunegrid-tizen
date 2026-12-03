#!/usr/bin/env bash
# Monta o app de TV empacotado em build/wgt/ e build/TuneGridSpike.wgt (sem assinatura: o
# Apps2Samsung assina ao instalar). O layout vai no pacote; o player do YouTube fica no Pages
# (docs/player.html), porque em file:// o YouTube recusa o embed (erro 153).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/build/wgt"
python3 -c 'import sys, xml.etree.ElementTree as ET; ET.parse(sys.argv[1])' "$ROOT/app/config.xml"
for f in "$ROOT"/docs/assets/*.js "$ROOT"/docs/spike/*.js; do node --check "$f"; done
rm -rf "$ROOT/build" && mkdir -p "$OUT"
cp "$ROOT/app/config.xml" "$ROOT/app/icon.png" "$OUT/"
for f in index.html grade.json privacidade.html termos.html manifest.webmanifest tv-check.html 3pc.html; do
  cp "$ROOT/docs/$f" "$OUT/"
done
cp -r "$ROOT/docs/assets" "$OUT/assets"
(cd "$OUT" && zip -qr -X "$ROOT/build/TuneGridSpike.wgt" .)
echo "Built $ROOT/build/TuneGridSpike.wgt"
