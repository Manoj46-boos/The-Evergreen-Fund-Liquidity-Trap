# Report-Pass Implementation — Evergreen_Fund_Visual_Audit_Report

Every Part 2 flaw (P2-01…P2-30) and every Part 3 upgrade (U1…U20) from
`Evergreen_Fund_Visual_Audit_Report.pdf` implemented, with one BEFORE/AFTER
render pair per item under `evidence/report-pass/` (naming
`BEFORE_<ID>_<scene>.png` / `AFTER_<ID>_<scene>.png`). The rubric — one
pass/fail check per item — is `docs/report-rubric.md`.

## Verification

- `node tools/render-check.mjs` — exit 0: 1934-frame collision sweep **clean**,
  U19 class gates (text-vs-figure / legend-vs-legend / chip-vs-title, 674
  samples each) **clean**, U20 contact budget (69 finance beats) **clean**,
  hand-dwell, scale-law, prop-ledger, occupancy, feed-density, silhouette,
  motion, frame-zero gates all **clean**.
- Render cost: 132.6 ms/frame (HEAD) → 134.5 ms/frame (with the kit) — **+1.4%**;
  the full film ≈ 1.8 h of frame rendering, inside Kaggle limits
  (`scripts/kaggle-render.sh`, CUT=first for the 10-12 min v1).
- Same video length (26.4 min timeline + the built FIRST_UPLOAD_CUT), language
  (English US), resolution (1920×1080 design grid) and FPS (30) unchanged.
- A real encode ran through the repo pipeline post-changes: 192 frames of the
  payoff beat → H.264 1920×1080 + AAC (`scripts/render-clip.mjs`).

## Design choices and the benchmark each follows

| # | Choice | Benchmark (report Part 3 §5 / §6) |
| --- | --- | --- |
| 1 | `wrapFreeColumn()` lives in theme.ts with an optional `rightFrac`; bigText passes its own certified column right edge (0.604W) because its reaction close-up sits at x=1390, left of the 0.74W default | U3's law ("wrap into [margin, 0.74W]; the clamp respects the host cone") — the cone bound follows the actual host, not the constant |
| 2 | bigText's support line caps at two rows with a designed ellipsis (capRowsWithEllipsis) instead of unlimited rows | §4.4's caption doctrine: "a cut must announce itself with a designed mark"; U6's chipLabelFit pattern |
| 3 | P2-26 "Alternate": at the camera's pull-out register (camScale < 0.97 — the statement dolly's own pull-out band, director.ts) the statement column re-anchors 0.26H → 0.40H | The report's one-word fix "Alternate" for statement frames at pull-out; the trigger reads the same camera register the flaw names |
| 4 | U2b host step capped at W*0.30 per the kit's exact formula | U2 kit code, verbatim |
| 5 | U8b: the wrapperMatrix host stages at the rail (rowLeft−100) with `pointAt` (fingertip ON the focused box edge) and the rail's touch band declared — the 1.6-rig body slab (~±195px) physically cannot stand in a 340px rail without plating either the frame edge or the row rect, so the lean was replaced by the clearance verb and the band declared | U8b ("the repo's own pointAt clearance solver parks the fingertip 40-60px outside the focused column's box, so no arm ever crosses card text"); the guard's host-pass rules |
| 6 | U9 proration: the pointAt band sits 80px past the measured "$50,000" glyph end — the kit's own "40-60px" band plus the fingertip pad's worst-camera margin (the pad ate a 60px band at the exit camera) | U9 ("the fingertip parks just outside the glyphs"); the kit's 40-60px clearance language |
| 7 | feeStack: the fist switched to pointAt against the active plate's left pad AND the stage dropped H*0.62 → H*0.67 — the BEFORE frame's head also plated the top chip band (part of the same P2-21 staging conviction) | U9 ("prorationDemo and feeStack switch from contact to the clearance solver against the value/row's measured rect") |
| 8 | U7 systemMap: figure outside the ring (walkR = R+150) at rig 1.3 per the kit; the kit's "palm on the nearest rim" is geometrically unreachable at every station (nearest rim point ~250-300px from the shoulder at rig 1.3's 153px reach), so all stations carry `pointAt` against the rim band — the arm extends toward the rim and never plates the labels; the stage-2 station lifts 0.70 → 0.35 rad (the sweep convicted the hip band on the verdict chip at 0.70) | U7's walkR + rig numbers verbatim; the pass condition ("figures read as people, legs never cross labels") governs where the kit's reach assumption could not hold |
| 9 | U12's freed band carries the case's sourcing line at 30px centered (y=746), in addition to the bottom sourceTag (full provenance stays) | U12 kit code ("under the grid: ctx.fillText(c.src, W/2, 746, W-700)") |
| 10 | P2-22 "Value-label": barRow's visible minimum fill rises 30 → 46px, the numeral binds to the DRAWN cap, and the beat supplies its own value label ("$15B"/"$388B") — which also retires the "+15%/+388%" percent mislabel the zoom convicted | P2-22's fix column ("Value-label"); the film's own number-accuracy law (dates and denominators on every number) |
| 11 | P2-23 "Trail": two decaying ghost wedges on the SAME flight path + three speed lines against the flight axis, both flights (cold open + prorate) | P2-23's fix column ("Trail") — stills must read "in flight" |
| 12 | P2-27 "Figure": the figure-frame grain register 0.5 → 0.3 | §5.2's premium register ("premium film grain runs 0.15-0.25 — felt, not seen") + the pipeline's transcode finding (0.3 is the lowest transcode-visible register) |
| 13 | P2-30 "Skip": the exit-grammar threshold 1400 → 4000ms — the 2.5-4s beat class never exit-animates | P2-30's fix column ("Skip"); the rotation note (styles still cycle on longer beats) |
| 14 | P2-28 "Declare": the gates-mode declaration now names exactly the three precision rows it draws (GATES_ROWS at module scope — declared = drawn) | §4.4 cross-cutting flaw 3 (the caption doctrine; declarations match the drawn copy) |
| 15 | U16: `feedFaceScale()` wired in BOTH host wrappers (financeHost + hostSmall — max with the existing face target); the brass pocket square already shipped in stickman-v2 (U-04), so the feed face lift was the missing half | U16 kit code ("every finance host passes faceScale: feedFaceScale(scale)") |
| 16 | U18: the kit's coordinates draw on the film's 1920×1080 design grid scaled to the packaging canvas (thumbnails render at 1280×720 — the kit's raw pixels assumed 1080p); the host ground anchors at 880 so the rig-2.9 head is not top-cropped (the pass condition "not a cropped afterthought" governs the anchor constant); the pulled 5% slice stays on the coin per U18's "the brass coin with its pulled slice center" | U18 kit code + the Sprouts/How-Money-Works packaging pattern (character left / object center / verdict right) |
| 17 | U20: `declareHostVerb()` in collision.ts; financeHost + hostSmall declare per frame; the gate samples every finance beat at 60% of its span and fails if a staged figure carries no contact/pointAt/edgeTap. systemMap's outside-ring staging honestly declares `pointAt` (see choice 8) | U20 ("every finance beat must declare one of the three verbs, enforced in the scene-prop validator; the gate makes it permanent") |
| 18 | U19: three pure rect-algebra gates in tools/render-check.mjs over the existing registries (texts/figures/rects), sampled on the 4s grid + every ≥1.6s beat's 55%/70% points (674 samples each); declared contacts exempt from check 1 | U19 ("three pure rect-algebra checks over the registries the engine already fills") |
| 19 | U5: the report's AUDIT_QS_FIT copy verbatim + the card top at 0.28H + a compacted vertical rhythm (QUESTION 44 / question 112 / sub from 106+rows+12) — the compact rhythm (not just the 0.28H lift) is what guarantees the 44px sub's two rows at every framing (measured with the real font: tools/measure-audit-subs.mjs) | U5 ("every sub then wraps to two rows at 44px and the ellipsis branch never fires") |
| 20 | U14: panel lines wrap at 560px into ≤2 rows at hy+56/hy+98; the script's two panel lines shortened to eight-word reads | U14 kit code ("baselines 704/746 — above CAPTION_ZONE_TOP (800) at any camera") |

## Unresolved / notes

- None unresolved. Every rubric check shows its pass on the AFTER render; the
  full gate suite exits 0. The gold-arc half of U14 ("alpha 0.20 → 0.10") was
  already retired by the prior audit pass — the arc no longer exists in
  ownerWorker (noted, nothing to change).
- U17 is a shipping decision: `SHIPPING_CUT` (FIRST_UPLOAD_CUT) is exported as
  the module's own shipping law and renders via `frame-dump --cut first` /
  `kaggle-render.sh CUT=first`; the 26-minute film is unchanged.
- The HF publish step of `scripts/kaggle-render.sh` needs the creator's own
  HF_TOKEN in the Kaggle secret store (the report's §7 setup) — no token ships
  in the repo.

## Independent panel verdict (final)

A separate reviewer that did not write the changes scored every BEFORE/AFTER
pair as a market panel (contact sheets + per-pair zooms + pixel diffs +
numeric speckle measurement). Final verdict after two evidence corrections it
forced (P2-23 re-rendered at the true mid-flight instants; P2-27 re-paired
from an actual figure-register frame with numeric verification):

- **Flaws: 30/30 RESOLVED · Upgrades: 20/20 RESOLVED · 50/50 — clean sheet.**
- Panel's market read: "the frame set now reads at the premium bar for a
  high-RPM US/UK/CA/AU/DE/Nordic finance audience: legible at feed scale, no
  silent drops, no figure-through-text collisions, and a thumbnail that would
  survive the impression fight."
