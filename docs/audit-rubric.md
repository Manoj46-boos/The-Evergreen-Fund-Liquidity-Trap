# THE EVERGREEN FUND — IMPLEMENTATION RUBRIC

One pass/fail check per flaw/bug (D-xx) and per upgrade (U-xx), plus the panel actions
(A-1..A-5) and the premium program actions (B-1..B-5, C-1..C-5, D-1..D-4, E-1..E-6,
F-1..F-3). Dimensions: INTERACT = character-to-scene/character-to-data interaction;
IDENTITY = visual identity (line, color, background, signature character); RIG = binding
and character animation (weight, timing, personality); PRINCIPLES = animation principles
(squash/stretch, anticipation, follow-through, easing); PACING = frame retention
(focal point, visual change every few seconds, readable numbers).

Pass rules:
- A flaw PASSES when the problem no longer appears in the after-render (or, for
  structural defects whose evidence class is measurement, when the certifying gate
  reports 0 occurrences on the current build — the E-2 precedent).
- An upgrade PASSES when the after-render shows the new capability working (pointing
  at / holding / balancing the numbers, the signature design applied, the pacing law
  firing).
- Items whose check is a process capability (render pipeline, export kit) PASS on the
  tool's own output artifact, not on a frame.

---

## A. FLAWS AND BUGS (D-01..D-33)

| ID | Check (pass = problem absent in after-render) | Dim | Evidence |
|----|-----------------------------------------------|-----|----------|
| D-01 | The presenter stands INSIDE his stage beside the exhibit, palm contacting its edge — he is no longer parked outside the data column; sub copy no longer clips ("e yield." gone) | INTERACT | BEFORE/AFTER_D01_host |
| D-02 | Two consecutive host beats show DIFFERENT exhibits and different terminal reads — decor no longer repeats beat after beat | IDENTITY | BEFORE/AFTER_D02_host |
| D-03 | Data rows/cards arrive spread across the hold (build-spread), not in a single burst; the stamp check/sub land mid-hold at 14%/30% | PACING | BEFORE/AFTER_D03_casefiles + hold gate |
| D-04 | Frame 0 carries the poster (kicker + $1M slot + label): no white/blank opening frame | IDENTITY | BEFORE/AFTER_D04_frame0 + poster gate |
| D-05 | Body copy sits at the readable-band floors (44px body / 36px labels) and cards no longer clip at 320px; vs-panel labels wrap clear of the figure | PACING | BEFORE/AFTER_D05_audit + feed-gate |
| D-06 | No caption window repeats wording already printed on screen (dedup registry active); the b049/b105 double-read class is absent | PACING | BEFORE/AFTER_D06_flow + caption-dedup gate |
| D-07 | Consecutive beats of caseFiles/auditChecklist/wrapperMatrix rotate framings (dossier/mirrored/read-out-zoom); no chip-over-chip overlaps | PACING | BEFORE/AFTER_D07_casefiles |
| D-08 | Single-line statements derive a 62px support line from their own narration; arrivals close the empty desert window | PACING | BEFORE/AFTER_D08_bigtext |
| D-09 | No stamp/plate crosses the character's face: statement-left + host-right editorial composition on bigText; wrapper rails give a full torso gap | IDENTITY | BEFORE/AFTER_D09_bigtext |
| D-10 | The brass % and the pulled slice never overlap the presenter's head; the host plants outside the glyph bbox | INTERACT | BEFORE/AFTER_D10_statreveal |
| D-11 | Scene objects (ring rim, fee plates) never cover the host: flowLiquidity palm lands ON the rim with the body outside; feeStack plates indent clear | INTERACT | BEFORE/AFTER_D11_feestack |
| D-12 | The host never occludes data: navGap label right-aligned on its own row, systemMap host clear of the ring, chartJourney grips only honest ink | INTERACT | BEFORE/AFTER_D12_navgap |
| D-13 | No headline clips mid-word: bigText/commentPrompt measure-fit with a readable floor and word wrap | PACING | BEFORE/AFTER_D13_commentprompt |
| D-14 | prorationDemo bars / values / card / host each own a measured band; no label sits under the figure; fingertip ON the $50,000 edge | INTERACT | BEFORE/AFTER_D14_proration |
| D-15 | Counting hands carry screen-space floors (24px palm / 9px finger base / 5px tip) — the count gesture reads at every rig | RIG | BEFORE/AFTER_D15_statreveal |
| D-16 | One face for 26 minutes: every voStyle reaches the five expressive body registers (no frozen face class on any beat) | RIG | BEFORE/AFTER_D16_statreveal |
| D-17 | The thumbnail draws the film's own face (no bespoke talk/jaw/faceScale override) — the poster man IS the film man | IDENTITY | BEFORE/AFTER_D17_thumb |
| D-18 | The figure reads at 320px on dark rooms: scarf in the brass register, outfit lifted one value step, ivory head visible | IDENTITY | BEFORE/AFTER_D18_host-feed |
| D-19 | Guest figures obey the one-ink law (worker in host trouser/shoe register, dark flat cap — no white-bonnet inversion) | IDENTITY | BEFORE/AFTER_D19_flow |
| D-20 | Pose changes carry the weight transfer (pelvis rock, leg counterbalance, 2.6px root absorb, head leads) — no teleporting poses | RIG | BEFORE/AFTER_D20 (evidence/d20-29) |
| D-21 | Real impacts squash: statement slam, stamp slam, % landing, bar arrivals, dossier flap, fee plates show the volume-preserving envelope | PRINCIPLES | BEFORE/AFTER_D21 (evidence/d20-29) |
| D-22 | Anticipation precedes arrivals: numerals coil 22px, bars dip into base, chips wind up before enter | PRINCIPLES | BEFORE/AFTER_D22 (evidence/d20-29) |
| D-23 | Follow-through on landings (2-arc settle) and the scarf draws at every rig with the width floor | PRINCIPLES | BEFORE/AFTER_D23 (evidence/d20-29) |
| D-24 | Idle life on holds: ledger check / pen-cup tap / step-back look on the 4.2s behavior clock with desk props present | RIG | BEFORE/AFTER_D24 (evidence/d20-29) |
| D-25 | Exits are staged: character walk-out on styles 0+3, camera carries style 2, no dead frame mid-exit | PACING | BEFORE/AFTER_D25 (evidence/d20-29) |
| D-26 | Card walls cut to ≤6-word reads with qualifiers in tag chips; feeStack side card ≤9 words | PACING | BEFORE/AFTER_D26 (evidence/d20-29) |
| D-27 | One number register per rank (hero 120 / sub 84 / chip 56) scene-wide — no ad-hoc numeral sizes | IDENTITY | BEFORE/AFTER_D27 (evidence/d20-29) |
| D-28 | No kicker repetition: idents run once then the mode carries its own line; every chip text unique by construction | PACING | BEFORE/AFTER_D28 (evidence/d20-29) |
| D-29 | Citations earn the bottom strip: brass source glyph + gold prefix on a readable 40px band | IDENTITY | BEFORE/AFTER_D29 (evidence/d20-29) |
| D-30 | Six thumbnails are six DISTINCT compositions (pull / face close-up / before-after / curiosity-gap / queue / dart trap) | IDENTITY | BEFORE/AFTER_D30 (evidence/d30-a5) |
| D-31 | The hook classes exist: face close-up, before/after, curiosity-gap (slice as the question mark's dot) | IDENTITY | BEFORE/AFTER_D31 (evidence/d30-a5) |
| D-32 | The end screen loop-back returns the cold-open question verbatim + the animated brass wedge hook to WATCH NEXT | PACING | BEFORE/AFTER_D32 (evidence/d30-a5) |
| D-33 | The first-upload cut is the shipping default (--cut first-upload across precache/render-chapter/render-master/upload-kit; --cut full still available) | PACING | shipping-order artifact + gate output |

## B. UPGRADES (U-01..U-24)

| ID | Check (pass = the new capability is visible working) | Dim | Evidence |
|----|------------------------------------------------------|-----|----------|
| U-01 | Fingertips land ON object edges (contact default replaces the 40-60px clearance); companion hosts touch their number/bar/card/dossier | INTERACT | BEFORE/AFTER_U01-U04_host, U07_* |
| U-02 | The host walks in beside the brass %, plants and brackets it (fist on stem); the prorate wedge splits off with squash + impact ring | INTERACT | BEFORE/AFTER_U02-U05_bigtext |
| U-03 | Companion rigs raised to 1.6-1.9 with a 14% figure-area floor; reaction close-ups (rig 2.2, faceScale 1.8) fire on the film's real twist/resolve keys | RIG | BEFORE/AFTER_U03 + reaction frames |
| U-04 | Every beat inherits an expression from its voStyle (brow slab 4px) — one face vocabulary across all beats | RIG | BEFORE/AFTER_U01-U04 pair |
| U-05 | Motion-budget gate fails the build on any 1.8s window without a ≥3% state change; statement beats restress every 2.4s | PACING | novelty-audit output |
| U-06 | The redesign reads: trouser ink down the legs, dress shoes, brass-rim glasses, 11px eyes, verlet satchel with sag + contact shadow | IDENTITY | BEFORE/AFTER_U01-U04_host |
| U-07 | Anchor runs broken: no anchor/pattern run exceeds 2 (21 beats re-sequenced: stamps, pull-quotes, stat pairs, crossings) | PACING | anchor triage gate |
| U-08 | Metaphors act: dossier OPENS (flap + seam), navGap towers PULL apart under the fist, audit chips DEAL, dashes TRAVEL, valve pulses, dust on slams | INTERACT | BEFORE/AFTER_U07_* + U08 frames |
| U-09 | Feed-proof matrix: unfocused columns at 0.85 alpha, 2-line caps, every operator his own column | PACING | BEFORE/AFTER pair + feed-gate |
| U-10 | Furniture diet: watermark + progress bar stand down on chapter cards, reaction windows, statement beats | IDENTITY | BEFORE/AFTER pair |
| U-11 | Hero-scale squash on every landing; stretch rides launchPulse | PRINCIPLES | BEFORE/AFTER pair (landing frame) |
| U-12 | Idle vocabulary: the four-state loop (weight shift, glance, foot shift, re-anchor) replaces the parked pose | RIG | BEFORE/AFTER pair |
| U-13 | Walk beats cross on a 2200ms runway and arrive INTO a contact verb on the headline hairline | INTERACT | BEFORE/AFTER_U13_walk |
| U-14 | ingest-analytics emits the ≤70% re-render worklist (process output exists) | PACING | tool output |
| U-15 | Cold open = 3 beats in 8s (% lands 0-0.3s, slice flies 1.7-2.7s, $1M→$50k strike 4-5.3s) + walk-through + 6% dolly | PACING | BEFORE/AFTER_U15 frames at 2s/5s |
| U-16 | One ink law enforced: stroke widths 3.5/1.5/6 at 1080p; white pill kicker retired for navy-glass gold kickerChip; figure-vs-display-type guard | IDENTITY | ink-law gate + BEFORE/AFTER pair |
| U-17 | Reaction close-ups grown 3→8 (every chapter pivot + twist + resolves), 1.6s windows | RIG | BEFORE/AFTER reaction frame |
| U-18 | The signature object ACTS: proration wedge-shear on the beat clock; the % CRACKS on the twist beat (fracture flash, spring settle) | PRINCIPLES | BEFORE/AFTER twist frame |
| U-19 | Dead props wired: trioConverge draws items/title/cornerNote; quoteCard honors noHost | INTERACT | BEFORE/AFTER trioConverge |
| U-20 | Render economy: chapter chunks + render-chapter (heap-capped, CRF 19 24fps) + render-master one-pass-per-chapter concat (smoke-verified) | PACING | chunk render log |
| U-21 | Preview discipline: npm run preview (10s 540p) works; lint:ink + probes in gates chain | PACING | preview render log |
| U-22 | Poster v3+ shipped: six A/B variants, face ≥25% frame spec, rope anchored to the hand | IDENTITY | thumbnails v0..v5 |
| U-23 | First-frame contract: frame 0 = pulled 5% slice beside the landed glyph (thumbnail promise in frame one) | IDENTITY | BEFORE/AFTER frame 0 |
| U-24 | Shorts discovery ladder: upload-kit exports six native moments + titles/tags/pinned comments + shipping schedule (process output exists) | PACING | shorts kit export |

## C. PANEL ACTIONS (A-1..A-5)

| ID | Check | Dim | Evidence |
|----|-------|-----|----------|
| A-1 | Editorial composition flipped: host blocks 0.52-0.62, measured wrap-and-fit headlines, exhibit as column footer — the left-third reservation is gone | IDENTITY | BEFORE/AFTER_A1 (evidence/d30-a5) |
| A-2 | No refusal verbs: stampCard host PRESSES the plate (plate yields 3px) on the slam clock; dotGrid host PINS the gold band | INTERACT | BEFORE/AFTER_A2 (evidence/d30-a5) |
| A-3 | Five occlusion scenes re-staged as interaction: chartJourney points UP into the plot; navGap MOUNTS the 100 bar (gap arrow grows from fingertip); systemMap WALKS THE RING; flowLiquidity CARRIES the payout coin; feeStack fist RIDES THE DEAL | INTERACT | BEFORE/AFTER_A3 (evidence/d30-a5) |
| A-4 | The thumbnail promise is in frame one: the host hauls the 5% wedge out of the disc BY ROPE and walks it to the $50,000 strike | INTERACT | BEFORE/AFTER_A4 (evidence/d30-a5) |
| A-5 | The hand lands, every time: HAND-DWELL GATE asserts the hand inside the declared object ≥40% of each staged beat (77 beats) | INTERACT | hand-dwell gate output |

## D. PROGRAM ACTIONS (the premium action tables)

| ID | Check | Dim | Evidence |
|----|-------|-----|----------|
| B-1 | One draw path: the poster renders through drawHost at rig 2.5 with the single faceScale law (no bespoke jaw overrides) | IDENTITY | BEFORE/AFTER_B1 |
| B-2 | Four hooks on every host: 6px glasses rim + one cyan glint, two gold suspenders, three-tone pocket square, scarf | IDENTITY | BEFORE/AFTER_B2 |
| B-3 | The knuckle notch reads at rig ≥2 (reverse-wound wedge); mitten holds below rig 2; count gestures only above rig 2.0 | RIG | BEFORE/AFTER_B3 |
| B-4 | World color frozen: per-chapter wash capped to 3.0-4.0%, bgTop/bgBottom locked — one navy world | IDENTITY | BEFORE/AFTER_B4 |
| B-5 | Guest ink law verified: ownerWorker draws through drawStickmanV2 (same ink, different person) | IDENTITY | BEFORE/AFTER_B5 |
| C-1 | Expression-keyed gesture pools wired at every host call site (urgent→shock/wry, reveal→aha, calm→close/leanIn) | RIG | BEFORE/AFTER_C1 |
| C-2 | The face talks with the hands: accent pulse routes browRaise (+0.2 on content words); raised-cosine blink on sentence boundaries | RIG | BEFORE/AFTER_C2 |
| C-3 | Head follow-through: glance yaw runs the 105ms lag law | PRINCIPLES | BEFORE/AFTER_C3 |
| C-4 | Keyed idle: stack-straighten on the 4.2s clock; data hosts tap the chart-card edge on accents; statement step-back at the 55% seam | RIG | BEFORE/AFTER_C4 |
| C-5 | Contact verbs land with weight: shoulder dips 3px for 2 frames at every contact easeAt | PRINCIPLES | BEFORE/AFTER_C5 |
| D-1(p) | slamStrike(dt, mass): 6% vertical squash + 3% horizontal stretch, ~220ms, 2-frame negative overshoot at all five named sites | PRINCIPLES | BEFORE/AFTER_D1p |
| D-2(p) | Anticipation law: slice shears back 20px pre-launch, bars dip into base, plates lift before the deal | PRINCIPLES | BEFORE/AFTER_D2p |
| D-3(p) | cardEnter 4.0% overshoot back-out is the default entrance; easeOutBack is the standard Penner curve (sign bug dead) | PRINCIPLES | BEFORE/AFTER_D3p |
| D-4(p) | Secondary motion: desk papers flutter 1-2px keyed to walk phase | PRINCIPLES | BEFORE/AFTER_D4p |
| E-1 | Zero dead frames: scene plate paints at every group boundary; poster-promise gate (20% frame 0), 8% blank floor on 97 boundary frames, emptiness probe | PACING | BEFORE/AFTER_E1 + gate |
| E-2 | Hold-life law: ≥1 content event per 2.5s on holds (652 events / 194 windows / 0 dead); statCards highlight rotation | PACING | interrupt-sweep output (gate-certified) |
| E-3 | Source citations as the 1px hairline chip row in the final 10% of a beat (19 call sites) | IDENTITY | BEFORE/AFTER_E3 |
| E-4 | Caption dedup everywhere: twelve scenes-data drawers declare their numbers | PACING | BEFORE/AFTER_E4 + gate |
| E-5 | Long runs re-blocked: wrapperMatrix per-wrapper HERO truck (44px, released before exit band); caseFiles/auditChecklist framings | PACING | BEFORE/AFTER_E5 |
| E-6 | Density bands: splitNumbers sheds the population band to the run's second beat; quoteCard consumes dotPayoff as the pull-quote chip | PACING | BEFORE/AFTER_E6 |
| F-1 | Three thumbnail families × two (A face close-up ×2, B object-only ×2, C full scene ×2) with THUMB_FAMILIES registry | IDENTITY | BEFORE/AFTER_F1 |
| F-2 | End screen: 40% card + 3s animated hook loop + START HERE chip; host tracks the card edge | PACING | BEFORE/AFTER_F2 |
| F-3 | The first-upload cut verified as the shipping default | PACING | BEFORE/AFTER_F3 + render manifest |
