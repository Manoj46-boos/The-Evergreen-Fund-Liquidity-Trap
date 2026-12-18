/**
 * U-20 (100-JUDGE VISUAL AUDIT — RENDER ECONOMY ON 8 GB): the 1080p MASTER
 * orchestrator. Walks the nine chapter chunks (one pass per chapter), spawns
 * each chunk render as its own Node process with the heap capped at 4 GB
 * (--max-old-space-size=4096 — the 8 GB Dell renders one chunk at a time,
 * nothing else lives in RAM), then stitches the chunks LOSSLESSLY with
 * ffmpeg concat (stream copy — no re-encode, no generation loss at the
 * seams). 24 fps H.264 CRF 19 (the audit's 18-20 band).
 *
 *   node scripts/render-master.mjs [--from 1] [--to 9] [--fps 24] [--crf 19]
 *
 * Per-chunk render on the Dell: 3-6 h; the full film renders overnight in
 * three sessions — resume any time with --from <next chunk>.
 */
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(REPO, '.render-check-build');
const MUXDIR = path.join(REPO, 'download', 'master');

const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : def;
};

const FPS = Number(arg('fps', 24));
const CRF = Number(arg('crf', 19));
const fromChunk = Number(arg('from', 1));
const toChunk = Number(arg('to', 9));

// ensure the engine build exists (same compile the harness uses)
if (!fs.existsSync(path.join(BUILD, 'director.js'))) {
  console.log('compiling the engine build...');
  const files = [
    'theme', 'easing', 'effects', 'stickman', 'stickman-v2', 'charts', 'textfx',
    'collision', 'scene-context', 'scene-props', 'scenes-host', 'scenes-data', 'scenes-text',
    'scale-law', 'composition', 'stage', 'perception', 'pivots', 'script-data', 'timeline',
    'director', 'thumbnail', 'shorts', 'encode',
  ].map((f) => path.join(REPO, 'src', 'lib', 'engine', f + '.ts'));
  execFileSync(
    'node_modules/.bin/tsc',
    [...files, '--outDir', BUILD, '--module', 'commonjs', '--moduleResolution', 'node',
     '--target', 'es2022', '--skipLibCheck', '--esModuleInterop', '--resolveJsonModule'],
    { stdio: 'inherit', cwd: REPO }
  );
}

// D-33: the SHIPPING DEFAULT is the FIRST-UPLOAD cut — the panel endorsed
// shipping the 10-12-minute cut first (--cut full renders the extended cut
// once the first video has earned it). The cut swaps the module's SCRIPT
// before the timeline builds, and reads the matching measured manifest.
const CUT = arg('cut', 'first-upload');
const sd = require(path.join(BUILD, 'script-data.js'));
let manifestFile = 'manifest.json';
if (CUT === 'first-upload' && sd.FIRST_UPLOAD_CUT) {
  sd.SCRIPT = sd.FIRST_UPLOAD_CUT;
  manifestFile = fs.existsSync(path.join(REPO, '.render-assets', 'manifest-first.json'))
    ? 'manifest-first.json'
    : 'manifest.json'; // the full manifest also carries the cut's lines (same TTS cache)
}
const { buildTimeline } = require(path.join(BUILD, 'timeline.js'));
const { chapterChunks } = require(path.join(BUILD, 'encode.js'));
const manifest = JSON.parse(fs.readFileSync(path.join(REPO, '.render-assets', manifestFile), 'utf8'));
const tl = buildTimeline(manifest, FPS);
const chunks = chapterChunks(tl);
const cutTag = CUT === 'first-upload' ? 'FIRST-UPLOAD' : 'FULL';

console.log(`master plan (cut: ${CUT} — ${cutTag}): ${chunks.length} chapter chunks · film ${(tl.durationMs / 60000).toFixed(1)} min · ${FPS} fps · CRF ${CRF}`);
chunks.forEach((c) =>
  console.log(`  chunk ${String(c.index).padStart(2, '0')} ${c.chapterId}  ${(c.startMs / 1000).toFixed(1)}s → ${(c.endMs / 1000).toFixed(1)}s  (${((c.endMs - c.startMs) / 1000).toFixed(1)}s)`)
);

fs.mkdirSync(MUXDIR, { recursive: true });
// U4 (report Part 4 — THE GATES BLOCK THE RENDER): the master refuses to
// start while the style/motion gate is red — the review shipped a film
// with 203 open guard violations because the gates could fail but not
// block. A red gate costs 40s here; a red master costs a Kaggle session.
if (!arg('skip-gates')) {
  // U1 (report Part 3 — THE VOICEOVER ALIGNMENT GATE): the master's FIRST
  // pre-flight. A cut whose beats speak each other's lines (the F-28 class:
  // a stale tracked manifest binding cut positions to old audio) never
  // reaches a render — a red gate costs 40s here, a trust-destroying master
  // costs a channel's credibility.
  console.log('pre-flight: vo-alignment-gate …');
  const vg = spawnSync(
    process.execPath,
    [path.join(REPO, 'tools', 'vo-alignment-gate.mjs'), '--cut', CUT === 'first-upload' ? 'first-upload' : 'full'],
    { stdio: 'inherit', cwd: REPO }
  );
  if (vg.status !== 0) {
    console.error('vo-alignment-gate RED — rebuild the cut manifest (scripts/build-manifest-first.mjs --force) or re-measure TTS (scripts/precache-tts.mjs) before rendering (or --skip-gates to override)');
    process.exit(1);
  }
  console.log('pre-flight: style-gate …');
  const g = spawnSync(process.execPath, [path.join(REPO, 'tools', 'style-gate.mjs')], { stdio: 'inherit', cwd: REPO });
  if (g.status !== 0) {
    console.error('style-gate RED — fix frames before rendering (or --skip-gates to override)');
    process.exit(1);
  }
  // U4 (review Part 3 — THE CADENCE LAW GATES THE RENDER): the master also
  // refuses a cut whose holds go static past the report's floors (8s in
  // the first 10 minutes, 12s later) — a red cadence costs 40s here, a
  // retention-leaking master costs a Kaggle session.
  console.log('pre-flight: cadence-gate --law …');
  const cg = spawnSync(process.execPath, [path.join(REPO, 'tools', 'cadence-gate.mjs'), '--law'], { stdio: 'inherit', cwd: REPO });
  if (cg.status !== 0) {
    console.error('cadence-gate RED — a static stretch breaks the cadence law (or --skip-gates to override)');
    process.exit(1);
  }
}
const t0 = Date.now();
for (const c of chunks) {
  if (c.index < fromChunk || c.index > toChunk) continue;
  const outFile = path.join(MUXDIR, `chunk-${cutTag}-${String(c.index).padStart(2, '0')}-${c.chapterId}.mp4`);
  if (fs.existsSync(outFile) && !arg('force')) {
    console.log(`chunk ${c.index} exists — skip (use --force to re-render)`);
    continue;
  }
  console.log(`\n── rendering chunk ${c.index}/${chunks.length} (${c.chapterId}) under the 4 GB heap cap ──`);
  const r = spawnSync(
    process.execPath,
    ['--max-old-space-size=4096',
     path.join(REPO, 'scripts', 'render-chapter.mjs'),
     '--chapter', String(c.index), '--fps', String(FPS), '--crf', String(CRF), '--cut', CUT],
    { stdio: 'inherit', cwd: REPO, env: process.env }
  );
  if (r.status !== 0) {
    console.error(`chunk ${c.index} FAILED (exit ${r.status}) — fix and re-run with --from ${c.index}`);
    process.exit(1);
  }
}
console.log(`\nchunks done in ${((Date.now() - t0) / 1000 / 60).toFixed(1)} min`);

// ── lossless stitch: ffmpeg concat demuxer, stream copy (NO re-encode) ──
const listFile = path.join(MUXDIR, 'concat-list.txt');
const parts = chunks
  .filter((c) => c.index >= fromChunk && c.index <= toChunk)
  .map((c) => path.join(MUXDIR, `chunk-${cutTag}-${String(c.index).padStart(2, '0')}-${c.chapterId}.mp4`));
for (const p of parts) {
  if (!fs.existsSync(p)) {
    console.error(`missing chunk ${p} — render it first (npm run master:chunk -- --from ${path.basename(p).slice(6, 8)})`);
    process.exit(1);
  }
}
fs.writeFileSync(listFile, parts.map((p) => `file '${p}'`).join('\n'));
const master = path.join(MUXDIR, `the-evergreen-fund-liquidity-trap-1080p-${cutTag}.mp4`);
// U7 (report Part 3 — THE LOUDNESS LOCK): the master mux normalizes to the
// platform's target (-14 LUFS integrated, -1.5 dBTP) so episode-to-episode
// loudness stops depending on script content. Video copies losslessly; the
// audio re-encodes AAC 192k through the loudnorm two-measure pass.
const hasAudio = (() => {
  try {
    const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', parts[0]], { stdio: 'pipe', cwd: REPO });
    return probe.toString().includes('audio');
  } catch { return false; }
})();
if (hasAudio) {
  execFileSync(
    'ffmpeg',
    ['-y', '-f', 'concat', '-safe', '0', '-i', listFile,
     '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', master],
    { stdio: 'pipe', cwd: REPO }
  );
  console.log(`MASTER written: ${master} (${(fs.statSync(master).size / 1e6).toFixed(1)} MB) — lossless concat of ${parts.length} chapter chunks, loudness locked to -14 LUFS`);
} else {
  execFileSync(
    'ffmpeg',
    ['-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', master],
    { stdio: 'pipe', cwd: REPO }
  );
  console.log(`MASTER written: ${master} (${(fs.statSync(master).size / 1e6).toFixed(1)} MB) — lossless concat of ${parts.length} chapter chunks (NO AUDIO STREAM — F-26 class: run the audio stage before upload)`);
}
