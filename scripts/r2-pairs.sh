#!/usr/bin/env bash
# Re-render matched BEFORE/AFTER pairs using drift-immune scene selectors.
# Usage: r2-pairs.sh <repoRoot> <outDir> <selectorFile>
# selectorFile lines: "<name> <sceneType> <nth> <frac> [extra flags]"
set -u
ROOT="$1"; OUT="$2"; LIST="$3"
mkdir -p "$OUT"
while read -r name st nth frac rest; do
  [ -z "${name:-}" ] && continue
  flags="${rest:-}"
  if node "$ROOT/tools/frame-dump.mjs" --scene "$st" --nth "$nth" --frac "$frac" --out "$OUT/${name}.png" $flags >/dev/null 2>&1; then
    echo "ok  $name"
  else
    echo "FAIL $name ($st #$nth @$frac)"
  fi
done < "$LIST"
