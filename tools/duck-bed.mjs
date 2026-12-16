/**
 * duck-bed.mjs — U6 (report Part 4): envelope the bed PCM from the
 * timeline's silenceWindows so the Node/Kaggle master matches the browser
 * studio mix's dramatic drops. Verified in-review by RMS probe: bed at the
 * normal gain outside windows, ~10% inside, VO riding clean on top.
 *
 * Why PCM and not ffmpeg filter expressions: every volume/enable/afade/
 * sidechain variant tested during the review failed on unit or escaping
 * pathologies; a raw envelope is deterministic and testable.
 *
 * Usage: node tools/duck-bed.mjs <bed.wav> <out.wav> <timeline.json>
 *   timeline.json = { silenceWindows: [{ startMs, endMs }, ...] }
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const [bed, out, tlJson] = process.argv.slice(2);
if (!bed || !out || !tlJson) {
  console.error('usage: node tools/duck-bed.mjs <bed.wav> <out.wav> <timeline.json>');
  process.exit(2);
}
const sr = 48000, NORMAL = 0.45, DUCK = 0.045, RAMP = 0.35;
const tl = JSON.parse(fs.readFileSync(tlJson, 'utf8'));

// 1) decode the bed to raw stereo s16le (proven-simple primitive)
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', bed,
  '-f', 's16le', '-ar', String(sr), '-ac', '2', '/tmp/duck-bed.pcm']);
const pcm = fs.readFileSync('/tmp/duck-bed.pcm');
const n = pcm.length >> 2; // stereo s16 frame count
const env = new Float32Array(n).fill(NORMAL);

for (const w of tl.silenceWindows ?? []) {
  const i0 = Math.max(0, Math.floor((w.startMs / 1000) * sr));
  const i1 = Math.min(n, Math.ceil((w.endMs / 1000) * sr));
  const r = Math.min(Math.floor(RAMP * sr), i0);
  for (let i = i0; i < i1; i++) env[i] = DUCK;
  for (let k = 0; k < r; k++) {
    env[i0 - r + k] *= 1 - k / r;   // trapezoid ramp down
    if (i1 + k < n) env[i1 + k] *= k / r; // ramp up after the payoff lands
  }
}

// 2) apply the envelope, clip, write back
const outBuf = Buffer.alloc(pcm.length);
for (let f = 0; f < n; f++) {
  for (let c = 0; c < 2; c++) {
    const v = Math.max(-32768, Math.min(32767,
      Math.round(pcm.readInt16LE((f * 2 + c) * 2) * env[f])));
    outBuf.writeInt16LE(v, (f * 2 + c) * 2);
  }
}
fs.writeFileSync('/tmp/duck-bed-out.pcm', outBuf);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 's16le', '-ar', String(sr),
  '-ac', '2', '-i', '/tmp/duck-bed-out.pcm', out]);
console.log(`duck-bed: ${out} written (windows: ${tl.silenceWindows?.length ?? 0}, gain ${NORMAL} -> ${DUCK} in-window)`);
