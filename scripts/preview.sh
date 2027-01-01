#!/usr/bin/env bash
# Writes preview.html (ignored by git). GitHub's own Markdown API renders the README.
set -euo pipefail
cd "$(dirname "$0")/.."
body=$(jq -Rs '{text: ., mode: "gfm"}' README.md | gh api markdown --input -)
cat > preview.html <<HTML
<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Profile preview</title>
<style>:root{color-scheme:light dark}body{margin:0;padding:24px 16px;background:light-dark(#fff,#0d1117);color:light-dark(#1f2328,#f0f6fc);font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
main{max-width:846px;margin:auto;padding:24px;border:1px solid light-dark(#d1d9e0,#3d444d);border-radius:6px}@media(max-width:600px){main{padding:16px}}
a{color:light-dark(#0969da,#4493f8)}img{max-width:100%;box-sizing:content-box}h2{padding-bottom:.3em;border-bottom:1px solid light-dark(#d1d9e0b3,#3d444db3);font-size:1.5em;margin:24px 0 16px}p,ul{margin:0 0 16px}sub{font-size:75%}</style>
<main>$body</main>
HTML
echo "Wrote $PWD/preview.html"
