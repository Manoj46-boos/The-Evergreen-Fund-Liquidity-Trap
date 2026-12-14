#!/bin/bash
# ============================================================================
# kaggle-render.sh — render the Vault Noir film on Kaggle (CPU, no browser)
# and publish the MP4 to Hugging Face. Free tools only.
#
# Kaggle setup (one notebook cell):
#   !git clone https://github.com/Manoj46-boos/The-Evergreen-Fund-Liquidity-Trap
#   !apt-get -y install libcairo2-dev libpango1.0-dev libgif-dev libjpeg-dev ffmpeg > /dev/null
#   %cd The-Evergreen-Fund-Liquidity-Trap && npm install --no-audit --no-fund
#   !bash scripts/kaggle-render.sh
#
# Secrets: add KAGGLE HF_TOKEN (a Hugging Face write token) via
#   Notebook → Add-ons → Secrets. Output lands at
#   hf://datasets/<HF_USER>/evergreen-fund-vault-noir/evergreen-vault-noir.mp4
# ============================================================================
set -euo pipefail

REPO="${REPO:-$(pwd)}"
# FPS=24: the film is authored and authenticated at 24fps — a 30fps default
# re-times every manifest duration and every beat clock against the wrong grid.
W="${W:-1920}"; H="${H:-1080}"; FPS="${FPS:-24}"
CUT="${CUT:-}"          # "first" = the built 10-12 min FIRST_UPLOAD_CUT; "" = full film
OUT="${OUT:-/kaggle/working/evergreen-vault-noir.mp4}"
HF_USER="${HF_USER:-your-hf-username}"
HF_REPO="${HF_REPO:-evergreen-fund-vault-noir}"

cd "$REPO"

# 1) compile the engine once (frame-dump's own build recipe, cached)
node tools/frame-dump.mjs --rebuild --at 0 --out /tmp/warmup.png

# 1b) AUDIT-PATCH M1: a first-upload render must run against the
# cut-remapped manifest — otherwise buildTimeline's positional
# `${ci}-${bi}-${si}` keys bind cut chapters 3/4 (original ch8/ch9) to the
# FULL script's ch3/ch4 voice, word timings and beat durations (the F-01
# master defect). Requires the tracked full TTS manifest.
if [ "${CUT:-}" = "first" ]; then
  if [ -f .render-assets/manifest.json ]; then
    node scripts/build-manifest-first.mjs --force
  else
    echo "WARN: .render-assets/manifest.json missing — run scripts/precache-tts.mjs first; falling back to estimated word timings."
  fi
fi

# 2) stream EVERY frame through ffmpeg (no intermediate PNGs, ~8GB free OK)
cat > /tmp/render-stream.mjs <<'EOF'
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { createCanvas, registerFont } from 'canvas';
const require = createRequire(import.meta.url);
const REPO = process.env.REPO;
const BUILD = path.join(REPO, '.render-check-build');
for (const [f, family, weight] of [
  ['Inter-400.ttf','Inter',400],['Inter-600.ttf','Inter',600],['Inter-700.ttf','Inter',700],
  ['Fraunces-400.ttf','Fraunces',400],['Fraunces-600.ttf','Fraunces',600],['Fraunces-700.ttf','Fraunces',700],
]) registerFont(path.join(REPO, 'public/fonts', f), { family, weight: String(weight) });
globalThis.document = { createElement: () => createCanvas(192, 192) };
globalThis.OffscreenCanvas = class { constructor(w, h) { return createCanvas(w, h); } };
const { splitSentences } = require(path.join(BUILD, 'easing.js'));
const sd = require(path.join(BUILD, 'script-data.js'));
const { buildTimeline } = require(path.join(BUILD, 'timeline.js'));
const { drawFrame } = require(path.join(BUILD, 'director.js'));
function estWords(text) {
  const words = text.split(/\s+/).filter(Boolean); const out = []; let t = 0;
  for (const w of words) { const d = Math.min(650, 180 + w.length * 38); out.push({ t: Math.round(t), d: Math.round(d), w }); t += d + 45; }
  return { words: out, durMs: Math.round(t) };
}
let SCRIPT = sd.SCRIPT;
if (process.env.CUT === 'first') SCRIPT = sd.FIRST_UPLOAD_CUT;
// U9 / F-18: the published master must not drift from its captions — the
// karaoke clock consumes the MEASURED TTS manifest (.render-assets/tts,
// the same cache the audio mix uses) and falls back to estWords ONLY for
// keys the cache does not carry. estWords alone accumulates per-sentence
// timing drift the high-RPM viewer hears against the highlight.
const manifest = { lines: {} };
const firstManifest = path.join(REPO, '.render-assets', 'manifest-first.json');
if (process.env.CUT === 'first' && fs.existsSync(firstManifest)) {
  // M1/F-01: consume the CUT-REMAPPED manifest — cut position i reads its
  // voice lines from ORIGINAL chapter ORIG[i], so cut ch3/ch4 play ch8/ch9's
  // voice, word timings and durations instead of full-script ch3/ch4's.
  Object.assign(manifest.lines, JSON.parse(fs.readFileSync(firstManifest, 'utf8')).lines);
} else {
  if (process.env.CUT === 'first') console.warn('WARN: manifest-first.json missing — positional cache keys will mis-bind cut ch3/ch4 (F-01). Run scripts/build-manifest-first.mjs first.');
  const cacheDir = path.join(REPO, '.render-assets/tts');
  if (fs.existsSync(cacheDir)) {
    for (const f of fs.readdirSync(cacheDir).filter((f2) => f2.endsWith('.json'))) {
      try { Object.assign(manifest.lines, JSON.parse(fs.readFileSync(path.join(cacheDir, f), 'utf8'))); } catch (e) { /* a torn cache entry falls back per key */ }
    }
  }
}
SCRIPT.forEach((chapter, ci) => chapter.beats.forEach((beat, bi) =>
  splitSentences(beat.vo).forEach((text, si) => {
    const key = `${ci}-${bi}-${si}`;
    if (!manifest.lines[key]) {
      const { words, durMs } = estWords(text);
      manifest.lines[key] = { key: `s-${ci}-${bi}-${si}`, durationMs: durMs, words };
    }
  })));
const tl = buildTimeline(manifest, Number(process.env.FPS));
const OPTS = { captions: 'karaoke', channelName: 'The Data Desk', nextVideoTitle: 'NAV Lag Explained', watermark: true, progressBar: true };
const W = Number(process.env.W), H = Number(process.env.H);
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');
// silence: the score beds live in public/beds (wav) — mux AFTER the video pass
// RAW PIPELINE LAW: canvas.toBuffer('raw') writes RGBA — 4 bytes per pixel.
// Declaring rgb24 (3 bytes/px) makes ffmpeg read every frame as 1.33 frames:
// each section stretches ~25% past its true duration and fills with shifted
// garbage. The input pix_fmt MUST stay rgba.
const ffmpeg = spawn('ffmpeg', ['-y', '-f', 'rawvideo', '-pix_fmt', 'rgba',
  '-s', `${W}x${H}`, '-r', process.env.FPS, '-i', '-',
  '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
  '-pix_fmt', 'yuv420p', process.env.OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
const total = Math.floor(tl.durationMs / (1000 / Number(process.env.FPS)));
for (let f = 0; f < total; f++) {
  const t = Math.round(f * (1000 / Number(process.env.FPS)));
  drawFrame(ctx, tl, t, OPTS);
  ffmpeg.stdin.write(await canvas.toBuffer('raw'));
  if (f % 1500 === 0) console.log(`frame ${f}/${total} (${(t / 60000).toFixed(1)} min)`);
}
await new Promise((res) => ffmpeg.stdin.end(res));
console.log('video pass done:', process.env.OUT);
// audio: the film's voice + score are produced by scripts/render-bed.mjs +
// the studio's audio pipeline (offline, free). On Kaggle, run
// `node scripts/render-bed.mjs` and the TTS cache in .render-assets/tts, then
// mux: ffmpeg -i video.mp4 -i mix.wav -c:v copy -c:a aac -shortest out.mp4
EOF
REPO="$REPO" W="$W" H="$H" FPS="$FPS" CUT="$CUT" OUT="$OUT" node /tmp/render-stream.mjs

# 3) publish to Hugging Face (datasets repo, free)
pip install -q huggingface_hub 2>/dev/null || true
python3 - <<EOF
import os
from huggingface_hub import HfApi
api = HfApi(token=os.environ.get("HF_TOKEN") or os.environ.get("KAGGLE_HF_TOKEN"))
api.create_repo(repo_id="${HF_USER}/${HF_REPO}", repo_type="dataset", exist_ok=True)
api.upload_file(path_or_fileobj="${OUT}", path_in_repo="evergreen-vault-noir-${CUT:-full}.mp4",
                repo_id="${HF_USER}/${HF_REPO}", repo_type="dataset")
print("published: https://huggingface.co/datasets/${HF_USER}/${HF_REPO}")
EOF

# ── U-11 (VISUAL QUALITY JUDGMENT): CHUNKED MODE for 8GB Kaggle sessions ──
# CHUNKS=1 bash scripts/kaggle-render.sh renders the film as NINE chapter
# chunks (scripts/render-chapter.mjs) and concat-copies them — the same
# output, one chapter in memory at a time. Usage:
#   CHUNKS=1 HF_USER=yourname HF_REPO=evergreen bash scripts/kaggle-render.sh
if [ "${CHUNKS:-0}" = "1" ]; then
  mkdir -p download/master
  # the canonical renderer's cut id is "first-upload" (render-chapter.mjs
  # defaults to it); the streaming path's "first" maps onto it here — an
  # unknown --cut silently falls back to the FULL script + FULL manifest.
  RC_CUT=$([ "${CUT:-}" = "first" ] && echo first-upload || echo full)
  for c in 1 2 3 4 5 6 7 8 9; do
    OUT="download/master/chunk-0$c.mp4" REPO="$REPO" W="$W" H="$H" FPS="$FPS" \
      node --max-old-space-size=4096 scripts/render-chapter.mjs --chapter "$c" --fps "$FPS" --cut "$RC_CUT" || exit 1
  done
  printf "file '%s'\n" download/master/chunk-*.mp4 > /tmp/concat.txt
  ffmpeg -v error -f concat -safe 0 -i /tmp/concat.txt -c copy "${OUT:-download/evergreen-full.mp4}"
  echo "chunked master written: ${OUT:-download/evergreen-full.mp4}"
fi

echo "DONE — $OUT"
