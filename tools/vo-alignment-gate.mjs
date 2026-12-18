/**
 * U1 (report Part 3 — VOICEOVER ALIGNMENT GATE).
 *
 * Refuses any master render whose beats speak each other's lines. Walks the
 * cut's timeline beat by beat, compares each beat's scripted first words
 * against the MEASURED manifest words the karaoke captions and the audio
 * mix will consume, and exits 1 on any mismatch. This is the gate that
 * would have caught F-28 (the tracked manifest-first.json shipping its
 * final two beats with swapped voiceover) before a Kaggle session burned
 * hours on a trust-destroying defect.
 *
 * Usage:
 *   node tools/vo-alignment-gate.mjs --cut first-upload   (default)
 *   node tools/vo-alignment-gate.mjs --cut full
 *
 * Exit 0 = GREEN (every beat speaks its own lines), exit 1 = RED.
 */
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(REPO, '.render-check-build');

const CUT = process.argv.includes('--cut')
  ? process.argv[process.argv.indexOf('--cut') + 1]
  : 'first-upload';

if (!fs.existsSync(path.join(BUILD, 'script-data.js'))) {
  console.error('vo-alignment-gate: no engine build — compile first (node tools/frame-dump.mjs --rebuild)');
  process.exit(1);
}

const sd = require(path.join(BUILD, 'script-data.js'));
const tlmod = require(path.join(BUILD, 'timeline.js'));

const FILE = CUT === 'first-upload' ? 'manifest-first.json' : 'manifest.json';
const manifestPath = path.join(REPO, '.render-assets', FILE);
if (!fs.existsSync(manifestPath)) {
  console.error(`vo-alignment-gate: missing ${FILE} — run scripts/build-manifest-first.mjs --force (cut) or scripts/precache-tts.mjs (full) first`);
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

if (CUT === 'first-upload' && sd.FIRST_UPLOAD_CUT) sd.SCRIPT = sd.FIRST_UPLOAD_CUT;
const tl = tlmod.buildTimeline(manifest, 24);

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
let bad = 0;
for (const b of tl.beats) {
  const want = norm((b.beat.vo || '').split(/\n/)[0].split(/\s+/).slice(0, 4).join(' '));
  if (!want) continue; // a beat without narration cannot misalign
  const s0 = b.sentences[0];
  const e = s0 ? manifest.lines[s0.lineId] : null;
  const got = e ? norm(e.words.slice(0, 4).map((w) => w.w).join(' ')) : 'missing';
  const want2 = want.split(' ').slice(0, 2).join(' ');
  if (!got.startsWith(want2) && !(want2.startsWith(got) && got !== 'missing')) {
    bad++;
    console.error(`VO MISMATCH ${b.chapter}:${b.beatIndex} (${b.beat.scene.sceneKey}): script="${want}" audio="${got}"`);
  }
}
console.log(bad
  ? `RED: ${bad} beat(s) speak the wrong lines (${FILE})`
  : `GREEN: every beat speaks its own lines (${FILE}, ${tl.beats.length} beats)`);
process.exit(bad ? 1 : 0);
