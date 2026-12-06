#!/usr/bin/env bash
# Report-pass BEFORE/AFTER frame renderer — one frame per report item.
# Usage: bash scripts/report-pass-frames.sh BEFORE|AFTER
set -u
cd "$(dirname "$0")/.."
WHICH="${1:-BEFORE}"
OUT="evidence/report-pass/$WHICH"
mkdir -p "$OUT"
dump() { # id scene t_ms [extra args]
  local id="$1" scene="$2" t="$3"; shift 3
  node tools/frame-dump.mjs --at "$t" "$@" --out "$OUT/${WHICH}_${id}_${scene}.png" >/dev/null 2>&1 \
    && echo "ok  $WHICH $id $scene" || echo "FAIL $WHICH $id $scene"
}
case "$WHICH" in
  BEFORE)
    dump P2-01 stampCard-c9window 1527000
    dump P2-02 wrapperMatrix-summary 470000
    dump P2-03a stampCard-available 750000
    dump P2-03b stampCard-terms 1240000
    dump P2-04 chartJourney 1150000
    dump P2-05 commentPrompt 1540000
    dump P2-06a auditChecklist-q1 1275000
    dump P2-06b auditChecklist-q4 1350000
    dump P2-06c auditChecklist-q8 1450000
    dump P2-07 bigText-c5conclusion 850000
    dump P2-08 systemMap 1495000
    dump P2-09 wrapperMatrix-framing0 310000
    dump P2-10 prorationDemo 555000
    dump P2-11 ownerWorker 1135000
    dump P2-12 endScreen 1565000
    dump P2-14 flowLiquidity 520000
    dump P2-15a caseFiles-readout 740000
    dump P2-15b caseFiles-readout2 805000
    dump P2-16a quoteCard 715000
    dump P2-16b quoteCard2 1190000
    dump P2-17 statCards 1045000
    dump P2-18 navGap 970000
    dump P2-20 trioConverge 865000
    dump P2-21 feeStack 1020000
    dump P2-22 barsCompare 140000
    dump P2-23a statReveal-wedge 2500
    dump P2-23b statReveal-wedge2 28000
    dump P2-26a bigText-pullout 55000
    dump P2-26b bigText-pullout2 220000
    dump P2-28 wrapperMatrix-gates 580000
    dump P2-30a shortbeat-exit 485800
    dump P2-30b shortbeat-exit2 592400
    node tools/frame-dump.mjs --thumb 0 --out "$OUT/${WHICH}_P2-13_thumbnail-v0.png" >/dev/null 2>&1 && echo "ok  $WHICH P2-13 thumbnail" || echo "FAIL $WHICH P2-13"
    ;;
  AFTER)
    dump P2-01 stampCard-c9window 1527000 --feed
    dump P2-02 wrapperMatrix-summary 470000
    dump P2-03a stampCard-available 750000
    dump P2-03b stampCard-terms 1240000
    dump P2-04 chartJourney 1150000
    dump P2-05 commentPrompt 1540000
    dump P2-06a auditChecklist-q1 1275000
    dump P2-06b auditChecklist-q4 1350000
    dump P2-06c auditChecklist-q8 1450000
    dump P2-07 bigText-c5conclusion 850000
    dump P2-08 systemMap 1495000
    dump P2-09 wrapperMatrix-framing0 310000
    dump P2-10 prorationDemo 555000
    dump P2-11 ownerWorker 1135000
    dump P2-12 endScreen 1565000
    dump P2-14 flowLiquidity 520000
    dump P2-15a caseFiles-readout 740000
    dump P2-15b caseFiles-readout2 805000
    dump P2-16a quoteCard 715000
    dump P2-16b quoteCard2 1190000
    dump P2-17 statCards 1045000
    dump P2-18 navGap 970000
    dump P2-20 trioConverge 865000
    dump P2-21 feeStack 1020000
    dump P2-22 barsCompare 140000
    dump P2-23a statReveal-wedge 2500
    dump P2-23b statReveal-wedge2 28000
    dump P2-26a bigText-pullout 55000
    dump P2-26b bigText-pullout2 220000
    dump P2-28 wrapperMatrix-gates 580000
    dump P2-30a shortbeat-exit 485800
    dump P2-30b shortbeat-exit2 592400
    node tools/frame-dump.mjs --thumb 0 --out "$OUT/${WHICH}_P2-13_thumbnail-v0.png" >/dev/null 2>&1 && echo "ok  $WHICH P2-13 thumbnail" || echo "FAIL $WHICH P2-13"
    ;;
esac
echo "done: $WHICH -> $OUT"
