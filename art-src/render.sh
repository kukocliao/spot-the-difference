#!/bin/bash
# usage: art-src/render.sh DOC260706_05_cow DOC2607061_01_apple   (base names, no _A/_B)
# Post-step: PIL quantize to 128 colours to keep files ~<250KB.
# Renders art-src/<name>_A.svg / _B.svg -> images/<name>_A.png / _B.png at 500x800 (1x; 2x was 1.4MB each because of paper grain).
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(dirname "$HERE")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TMP="$(mktemp -d)"
for n in "$@"; do for v in A B; do
  src="$HERE/${n}_$v.svg"; out="$REPO/images/${n}_$v.png"
  [ -f "$src" ] || { echo "missing $src"; continue; }
  cat > "$TMP/w.html" <<HTML
<!doctype html><html><body style="margin:0;background:#FFFBF1"><img src="file://$src" style="display:block;width:500px;height:800px"></body></html>
HTML
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=500,800 --screenshot="$out" "file://$TMP/w.html" >/dev/null 2>&1
  python3 -c "from PIL import Image;import sys;i=Image.open(sys.argv[1]).convert('RGB');i.quantize(128,dither=Image.Dither.NONE).save(sys.argv[1],optimize=True)" "$out"
  echo "$out  $(sips -g pixelWidth -g pixelHeight "$out" | awk '/pixel/{printf $2" "}')  $(du -k "$out" | cut -f1)KB"
done; done
rm -rf "$TMP"
