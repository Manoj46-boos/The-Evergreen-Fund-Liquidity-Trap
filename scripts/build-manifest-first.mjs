/**
 * AUDIT-PATCH M1 — build the FIRST-UPLOAD CUT's audio manifest.
 *
 * THE DEFECT: render-master.mjs / render-chapter.mjs default to
 * `--cut first-upload` and look for `.render-assets/manifest-first.json`;
 * the repo ships no such file, so the render falls back to the FULL
 * script's manifest. The cut swaps SCRIPT to FIRST_UPLOAD_CUT (chapters
 * ch1, ch2, ch8, ch9) but buildTimeline discovers sentences POSITIONALLY
 * (`${ci}-${bi}-${si}`), so cut chapters 3 and 4 (ch8/ch9) bind to the
 * full script's chapters 3 and 4 TTS lines: the shipped default would
 * play chapters 3/4's VOICE, WORD TIMINGS and KARAOKE CAPTIONS under
 * chapters 8/9's visuals, with wrong beat durations.
 *
 * THE FIX: remap the full manifest into cut positions. The cut keeps each
 * chapter's beat indices and sentence indices unchanged, so the mapping
 * is a pure key rewrite: cut position i reads its lines from original
 * position ORIG[i]. Run once before a first-upload master render:
 *
 *   node scripts/build-manifest-first.mjs
 *
 * Deterministic; writes .render-assets/manifest-first.json only if absent
 * (pass --force to overwrite).
 */
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(REPO, '.render-check-build');
const OUT = path.join(REPO, '.render-assets', 'manifest-first.json');

// the cut's chapter order as ORIGINAL positions in SCRIPT (0-based)
const ORIG = [0, 1, 7, 8];

// U5 (report Part 3 — THE RETENTION PACING LAW): the cut re-orders ch1's
// beats (the bigText beat swaps with the proration beat). The TTS cache is
// TEXT-keyed per ORIGINAL (chapter, beat, sentence) — the cut's beat i must
// read its audio from the ORIGINAL beat that now plays at cut position i.
// cut ci 0: [0,1,2,4,3,5,...] — positions 3 and 4 swap.
const BEAT_PERM = { 0: { 3: 4, 4: 3 } };

if (fs.existsSync(OUT) && !process.argv.includes('--force')) {
  console.log('manifest-first.json exists — skip (--force to overwrite)');
  process.exit(0);
}

const { FIRST_UPLOAD_CUT } = require(path.join(BUILD, 'script-data.js'));
if (!FIRST_UPLOAD_CUT) {
  console.error('this build has no FIRST_UPLOAD_CUT — compile the engine first');
  process.exit(1);
}
// sanity: the cut's chapter count must match ORIG's length
if (FIRST_UPLOAD_CUT.length !== ORIG.length) {
  console.error(`FIRST_UPLOAD_CUT has ${FIRST_UPLOAD_CUT.length} chapters, ORIG map has ${ORIG.length} — update ORIG`);
  process.exit(1);
}

const full = JSON.parse(fs.readFileSync(path.join(REPO, '.render-assets', 'manifest.json'), 'utf8'));
const out = { lines: {} };
let moved = 0;
ORIG.forEach((origCi, cutCi) => {
  const perm = BEAT_PERM[cutCi] ?? {};
  const re = new RegExp(`^${origCi}-(\\d+)-(\\d+)$`);
  for (const [key, entry] of Object.entries(full.lines)) {
    const m = re.exec(key);
    if (m) {
      // U5: the cut's beat index maps through BEAT_PERM — the audio follows
      // the beat that plays at this cut position (audio is text-keyed, so
      // the swapped beat carries its own measured words and durations).
      const origBi = perm[m[1]] !== undefined ? perm[m[1]] : Number(m[1]);
      out.lines[`${cutCi}-${m[1]}-${m[2]}`] =
        full.lines[`${origCi}-${origBi}-${m[2]}`] ?? entry;
      moved++;
    }
  }
});
fs.writeFileSync(OUT, JSON.stringify(out));
console.log(`manifest-first.json written: ${moved} lines mapped across ${ORIG.length} cut chapters`);
