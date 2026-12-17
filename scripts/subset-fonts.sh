#!/usr/bin/env bash
# Gera WOFF2 com só os caracteres e eixos usados. Precisa de: pip install fonttools brotli
set -euo pipefail
cd "$(dirname "$0")/.."
PY=${PYTHON:-python3}
U="U+0020-007E,U+00A0-00FF,U+0152-0153,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+2039-203A,U+20AC"
FEAT="kern,liga,clig,calt,ccmp,locl,mark,mkmk,tnum,lnum"
tmp=$(mktemp -d)
$PY -m fontTools varLib.instancer "fonts-src/Anybody[wdth,wght].ttf" wdth=50:150 wght=300:900 -o "$tmp/anybody.ttf"
$PY -m fontTools varLib.instancer "fonts-src/Figtree[wght].ttf" wght=400:700 -o "$tmp/figtree.ttf"
for f in anybody figtree; do
  $PY -m fontTools subset "$tmp/$f.ttf" --unicodes="$U" --layout-features="$FEAT" \
    --flavor=woff2 --no-hinting --desubroutinize --name-IDs='*' --output-file="public/fonts/$f.woff2"
done
rm -rf "$tmp"
ls -l public/fonts
