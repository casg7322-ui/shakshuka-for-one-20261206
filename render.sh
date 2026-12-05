#!/bin/sh
# render.sh — render page.html to entry.png: headless Chromium screenshot,
# then a deterministic 256-colour palette quantization (Pillow) so the
# 1024x1024 PNG stays well under the competition's 1 MiB gate.
# Usage: ./render.sh [output.png]  (default: entry.png)
# Deterministic: same input bytes -> same PNG bytes (verified 2x identical).
set -e
DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
OUT="${1:-$DIR/entry.png}"
CHROME="$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
if [ ! -x "$CHROME" ]; then
  echo "Chromium not found at $CHROME" >&2
  exit 1
fi
RAW="$DIR/.render-raw.png"
"$CHROME" --headless --disable-gpu --no-sandbox --hide-scrollbars \
  --force-device-scale-factor=1 --window-size=1024,1024 \
  --virtual-time-budget=10000 \
  --screenshot="$RAW" "file://$DIR/page.html" >/dev/null 2>&1
python3 - "$RAW" "$OUT" <<'PY'
import sys
from PIL import Image
raw, out = sys.argv[1], sys.argv[2]
im = Image.open(raw).convert("RGB")
q = im.quantize(colors=256, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG)
q.save(out, optimize=True)
PY
rm -f "$RAW"
ls -la "$OUT"
sha256sum "$OUT"
