#!/usr/bin/env bash
# Package app/ (the Tizen shell that opens the GitHub Pages site) into build/TuneGridSpike.wgt.
# Unsigned: Apps2Samsung signs it at install time.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
python3 -c 'import sys, xml.etree.ElementTree as ET; ET.parse(sys.argv[1])' "$ROOT/app/config.xml"
for f in "$ROOT"/docs/spike/*.js "$ROOT"/docs/assets/*.js; do node --check "$f"; done
rm -rf "$ROOT/build" && mkdir -p "$ROOT/build"
(cd "$ROOT/app" && zip -qr -X "$ROOT/build/TuneGridSpike.wgt" .)
echo "Built $ROOT/build/TuneGridSpike.wgt"
