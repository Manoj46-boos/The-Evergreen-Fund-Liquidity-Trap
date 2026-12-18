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
CUT="${CUT:-}"          # "first" = the built first-upload cut; "" = full film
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
# U1 (report Part 3): the rebuild is followed by the VOICEOVER ALIGNMENT
# GATE — a cut whose beats speak each other's lines never reaches a render.
if [ "${CUT:-}" = "first" ]; then
  if [ -f .render-assets/manifest.json ]; then
    node scripts/build-manifest-first.mjs --force
    node tools/vo-alignment-gate.mjs --cut first-upload
  else
    echo "WARN: .render-assets/manifest.json missing — run scripts/precache-tts.mjs first; falling back to estimated word timings."
  fi
fi

# U7 (report Part 3 — THE COMPLETE AUDIO PATH): the DEFAULT path is the
# chunked renderer (render-chapter.mjs), which mixes voice + score with the
# timeline's ducking and locks loudness (-14 LUFS) at the mux. The old
# default (the streamed shell) rendered -an and its audio stage was a
# source comment — run as documented, it uploaded a SILENT film (F-26, an
# automatic disqualifier for a narration-led explainer). The streamed path
# remains available (CHUNKS=0) and now carries the SAME audio stage.
CHUNKS="${CHUNKS:-1}"

if [ "$CHUNKS" = "1" ]; then
  # ── the audio-complete chunked path (the default) ────────────────────────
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
  # U7: the master mux locks loudness to the platform target (both mux
  # points — the chunk encodes and this concat — carry the lock).
  ffmpeg -v error -f concat -safe 0 -i /tmp/concat.txt \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:v copy -c:a aac -b:a 192k "${OUT:-download/evergreen-full.mp4}"
  echo "chunked master written: ${OUT:-download/evergreen-full.mp4} (loudness locked to -14 LUFS)"
  MP4="${OUT:-download/evergreen-full.mp4}"
else
  # ── the streamed path (CHUNKS=0), with its own audio stage ───────────────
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
// F-29/U9: the karaoke clock consumes the MEASURED TTS manifest — the same
// cache the audio mix uses — and falls back to estWords ONLY for keys the
// manifest does not carry.
const manifest = { lines: {} };
const firstManifest = path.join(REPO, '.render-assets', 'manifest-first.json');
if (process.env.CUT === 'first' && fs.existsSync(firstManifest)) {
  Object.assign(manifest.lines, JSON.parse(fs.readFileSync(firstManifest, 'utf8')).lines);
} else {
  const fullManifest = path.join(REPO, '.render-assets', 'manifest.json');
  if (fs.existsSync(fullManifest)) Object.assign(manifest.lines, JSON.parse(fs.readFileSync(fullManifest, 'utf8')).lines);
  const cacheDir = path.join(REPO, '.render-assets/tts');
  if (fs.existsSync(cacheDir)) {
    for (const f of fs.readdirSync(cacheDir).filter((f2) => f2.endsWith('.json'))) {
      try { Object.assign(manifest.lines, JSON.parse(fs.readFileSync(path.join(cacheDir, f), 'utf8'))); } catch (e) { /* torn cache entry falls back per key */ }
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
// RAW PIPELINE LAW: canvas.toBuffer('raw') writes RGBA — the input pix_fmt
// MUST stay rgba (rgb24 makes ffmpeg read every frame as 1.33 frames).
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
fs.writeFileSync('/tmp/evergreen-tl.json', JSON.stringify({ beats: tl.beats.map((b) => ({ startMs: b.startMs, sentences: b.sentences.map((s) => ({ lineId: s.lineId, startMs: s.startMs, audioDurMs: s.audioDurMs })) })) }));
console.log('video pass done:', process.env.OUT);
EOF
  REPO="$REPO" W="$W" H="$H" FPS="$FPS" CUT="$CUT" OUT="$OUT" node /tmp/render-stream.mjs

  # ── the streamed path's AUDIO STAGE (U7): voice + score, mixed and locked ──
  # The mix mirrors render-chapter's grammar: every VO mp3 at its measured
  # absolute offset (adelay) over the sf2 bed (looped, faded, side-chain
  # ducked by the summed VO bus). Loudness locks at the mux below.
  CLIP_DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
  export CLIP_DUR
  MANIFEST_FILE=$([ "${CUT:-}" = "first" ] && echo manifest-first.json || echo manifest.json)
  export MANIFEST_FILE
  python3 - <<'PYEOF'
import json, os, subprocess
REPO = os.environ['REPO']
tl = json.load(open('/tmp/evergreen-tl.json'))
manifest = json.load(open(f"{REPO}/.render-assets/{os.environ['MANIFEST_FILE']}"))
dur = float(os.environ['CLIP_DUR'])
# filter labels are built from chr(91)/chr(93) so the graph never depends
# on literal bracket tokens surviving every editor/transport layer.
L, R = chr(91), chr(93)
BED = L + 'bed' + R
MIX = L + 'out' + R
inputs = ['-i', f'{REPO}/public/beds/sf2-sparse-0.wav']
parts = [f'{L}0:a{R}aloop=loop=-1:size=2e9,atrim=0:{dur:.3f},volume=0.30,afade=t=in:d=0.6{BED}']
vos = []
i = 1
for b in tl['beats']:
    for s in b['sentences']:
        e = manifest['lines'].get(s['lineId'])
        if not e:
            continue
        f = f"{REPO}/.render-assets/tts/{e['key']}.mp3"
        if not os.path.exists(f):
            continue
        inputs += ['-i', f]
        d = max(0, int(s['startMs']))
        parts.append(f'{L}{i}:a{R}adelay={d}|{d},volume=1.0{L}vo{i}{R}')
        vos.append(f'{L}vo{i}{R}')
        i += 1
if vos:
    # correct duck grammar: split the BED (main+side), split the VOICE SUM
    # (mix+sidechain key); the bed ducks under the voice, then voice + ducked
    # bed sum to the mix.
    VOSUM = L + 'voSum' + R
    parts.append(''.join(vos) + f'amix=inputs={len(vos)}:normalize=0:duration=longest{VOSUM}')
    parts.append(f'{VOSUM}asplit=2{L}voMain{R}{L}voKey{R}')
    parts.append(f'{BED}{L}voKey{R}sidechaincompress=threshold=0.03:ratio=6:attack=40:release=400{L}bedD{R}')
    parts.append(f'{L}bedD{R}{L}voMain{R}amix=inputs=2:normalize=0:duration=first{MIX}')
else:
    parts.append(f'{BED}anull{MIX}')
fc = ';'.join(parts)
subprocess.run(['ffmpeg', '-y', *inputs, '-filter_complex', fc, '-map', MIX,
                '-ar', '48000', '-ac', '2', '/tmp/evergreen-mix.wav'], check=True,
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print(f'mix written: /tmp/evergreen-mix.wav ({len(vos)} VO lines, bed ducked)')
PYEOF

  ffmpeg -y -i "$OUT" -i /tmp/evergreen-mix.wav \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:v copy -c:a aac -b:a 192k -shortest "${OUT%.mp4}-av.mp4"
  mv "${OUT%.mp4}-av.mp4" "$OUT"
  echo "audio stage done: $OUT (loudness locked to -14 LUFS)"
  MP4="$OUT"
fi

# ── publish to Hugging Face (datasets repo, free; token from Kaggle Secrets) ──
pip install -q huggingface_hub 2>/dev/null || true
python3 - <<EOF
import os
from huggingface_hub import HfApi
api = HfApi(token=os.environ.get("HF_TOKEN") or os.environ.get("KAGGLE_HF_TOKEN"))
api.create_repo(repo_id="${HF_USER}/${HF_REPO}", repo_type="dataset", exist_ok=True)
api.upload_file(path_or_fileobj="${MP4}", path_in_repo="evergreen-vault-noir-${CUT:+first-}${CUT:-full}.mp4",
                repo_id="${HF_USER}/${HF_REPO}", repo_type="dataset")
print("published: https://huggingface.co/datasets/${HF_USER}/${HF_REPO}")
EOF

echo "DONE — ${MP4}"
