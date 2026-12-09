#!/usr/bin/env bash
# R2 evidence renderer — BEFORE/AFTER pairs for the F-series flaw report.
# Usage: scripts/r2-evidence.sh BEFORE < out-list.txt
#   or:  scripts/r2-evidence.sh AFTER  < out-list.txt
# out-list lines: "<ID>_<scene> <atMs> [extra flags]"
set -u
MODE="${1:?mode BEFORE|AFTER}"
OUT="evidence/r2/$MODE"
mkdir -p "$OUT"
while read -r name at rest; do
  [ -z "${name:-}" ] && continue
  flags="${rest:-}"
  if node tools/frame-dump.mjs --at "$at" --out "$OUT/${name}.png" $flags >/dev/null 2>&1; then
    echo "ok  $MODE/$name ($at)"
  else
    echo "FAIL $MODE/$name ($at)"
  fi
done
