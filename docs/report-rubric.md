# Report Rubric — Evergreen_Fund_Visual_Audit_Report implementation

One pass/fail check per report item. A flaw **passes** when the problem no
longer appears in the AFTER render (same scene, same timestamp as the BEFORE).
An upgrade **passes** when the AFTER render shows the new capability working.
Items are judged on the rendered pixels (and, where the report demands it, the
320px feed downsample), never on code intent.

## Flaws (Part 2) — 30 checks

| ID | Check (pass condition on the AFTER frame) | Evidence frame(s) |
| --- | --- | --- |
| P2-01 | Payoff stamp t≈1527s: no part of the stamp word, kicker chip or checkmark is occluded by the reaction close-up head/scarf; the full "5% ≠ YOUR EXIT" reads at 1080p and at 320px. | BEFORE/AFTER_P2-01_stampCard-c9window |
| P2-02 | wrapperMatrix summary: the summary chip does not intersect the title band (title baseline y=218; chip sits on its own row below the gold rule). | BEFORE/AFTER_P2-02_wrapperMatrix-summary |
| P2-03 | Standing-host stamps t≈750s/1240s: the stamp word's first letters are not behind the host — plate keeps a ≥48px channel to the host zone (or the host steps right). | BEFORE/AFTER_P2-03_stampCard-* |
| P2-04 | chartJourney legend: no entry overprints another; entries advance by measured width; an entry that crosses the safe bound is dropped, never overprinted. | BEFORE/AFTER_P2-04_chartJourney |
| P2-05 | commentPrompt: no bubble plate intersects the host's body cone. | BEFORE/AFTER_P2-05_commentPrompt |
| P2-06 | All eight audit cards render their sub copy complete — the fitLines ellipsis branch never fires on any question. | BEFORE/AFTER_P2-06_auditChecklist-q* |
| P2-07 | bigText statement + reaction close-up: the gold support line wraps inside the free column (right edge ≤ 0.74W gutter) — never runs into the close-up head band; no mid-clause 64-char slice. | BEFORE/AFTER_P2-07_bigText-c5-conclusion |
| P2-08 | systemMap: the walking figure is OUTSIDE the ring (walkR = R+150) at rig 1.3; legs/labels never overprint. | BEFORE/AFTER_P2-08_systemMap |
| P2-09 | wrapperMatrix framing beats: no arm crosses card text (pointAt clearance against the focused column box). | BEFORE/AFTER_P2-09_wrapperMatrix-framing0 |
| P2-10 | prorationDemo: the fingertip does not stand on the "$50,000" glyphs — clearance against the measured value rect. | BEFORE/AFTER_P2-10_prorationDemo |
| P2-11 | ownerWorker: every drawn panel line sits above the caption band (baselines ≤746); no clipped line at the frame bottom. | BEFORE/AFTER_P2-11_ownerWorker |
| P2-12 | endScreen: no sub-floor faces (every face ≥30px on the 1080 grid). | BEFORE/AFTER_P2-12_endScreen |
| P2-13 | Thumbnail v0 re-staged: character large at the left third, object center, verdict stacked right — the host is not a cropped afterthought. | BEFORE/AFTER_P2-13_thumbnail-v0 |
| P2-14 | flowLiquidity: pipes bundle clear of the operator's column (overhead trunk); the gate palm does not cross the rim stroke. | BEFORE/AFTER_P2-14_flowLiquidity |
| P2-15 | caseFiles framing C: single-stat cell ≤640px, grid centered, the freed band carries the sourcing line. | BEFORE/AFTER_P2-15_caseFiles-readout |
| P2-16 | quoteCard: ghost brand-K draws at 0.70W, clear of the standing host's legs. | BEFORE/AFTER_P2-16_quoteCard |
| P2-17 | statCards chip label: no silent word drop — any cut is announced by a designed ellipsis. | BEFORE/AFTER_P2-17_statCards |
| P2-18 | navGap hypothetical chips: chip 2 x = chip 1 measured end + 24px (own row on overflow) — no overlap. | BEFORE/AFTER_P2-18_navGap |
| P2-19 | navGap mount: no 0.85 miniature — figure reads as a person (rig 1.3). | BEFORE/AFTER_P2-19_navGap |
| P2-20 | trioConverge: the gold chip does not plate the scene headline (own certified row). | BEFORE/AFTER_P2-20_trioConverge |
| P2-21 | feeStack: no arm crosses the row text (clearance against the row's measured rect). | BEFORE/AFTER_P2-21_feeStack |
| P2-22 | barsCompare: no floating value label — small bars keep a visible minimum and the label binds to the bar cap. | BEFORE/AFTER_P2-22_barsCompare |
| P2-23 | statReveal: the mid-flight wedge + rope carry a motion trail — stills read "in flight", not an unexplained cone + stray curve. | BEFORE/AFTER_P2-23_statReveal |
| P2-24 | Room-rail furniture labels ≥26px. | BEFORE/AFTER_P2-24_roomRail |
| P2-25 | Side rigs: face reads at feed scale (faceScale lift at small rigs; glasses/eyes visible at 320px). | BEFORE/AFTER_P2-25_feed-hosts |
| P2-26 | Statement frames at camera pull-out: the alternate register keeps the composition balanced at t≈55s/220s. | BEFORE/AFTER_P2-26_bigText-pullout |
| P2-27 | Figure-frame grain register ≤0.3 — grain no longer fights the figure's ink. | BEFORE/AFTER_P2-27_grain |
| P2-28 | wrapperMatrix gates declaration declares exactly what the scene draws. | (declaration audit + gates frame) |
| P2-29 | ownerWorker staging breadth: panel lines ≤8 words / ≤2 rows; one line of tension (arc quieted to 0.10). | BEFORE/AFTER_P2-29_ownerWorker |
| P2-30 | Short beats (2.5–4s) skip the exit animation — no exit flicker inside a short beat. | BEFORE/AFTER_P2-30_shortbeat-exit |

## Upgrades (Part 3) — 20 checks

| ID | Check | Evidence |
| --- | --- | --- |
| U1 | Reaction-aware payoff layout: while a reaction window is live the ribbon shifts (+300, −70) clear of the head band; every element keys off the one layout function. | AFTER_P2-01 (t≈1527s) |
| U2 | Stamp-host measured-fit law: stamp type shrinks until the plate clears the host +48px; host steps right if the floor would be violated. | AFTER_P2-03 (t≈750s/1240s) |
| U3 | Free-column text law: wrapFreeColumn() wraps bigText support lines, commentPrompt bubbles and ownerWorker panels into [margin, 0.74W]; clamp respects the host cone. | AFTER_P2-05/07/11 |
| U4 | Measured legend pitch: entries consume measured width; overflow dropped. | AFTER_P2-04 |
| U5 | Audit subs always fit: 15-word subs + card top 0.28H; ellipsis branch never fires. | AFTER_P2-06 |
| U6 | chipLabelFit: two measured rows then a designed ellipsis; applied to statCards + endScreen small copy. | AFTER_P2-17/12 |
| U7 | System-map + mount re-stages: walkR = R+150 rig 1.3; navGap mount rig 1.3. | AFTER_P2-08/19 |
| U8 | wrapperMatrix cleanups: chip own row y=268; host presents WITH pointAt clearance; trioConverge chip same row pattern. | AFTER_P2-02/09/20 |
| U9 | pointAt clearance on prorationDemo + feeStack (measured rects). | AFTER_P2-10/21 |
| U10 | Pipe trunk: pipes bundle through an overhead quadratic; travelling coins sample the same curve. | AFTER_P2-14 |
| U11 | Measured chip rows (navGap and everywhere two chips share a band). | AFTER_P2-18 |
| U12 | Case read-out cell cap 640 + centered grid + sourcing line. | AFTER_P2-15 |
| U13 | quoteCard ghost-K at 0.70W. | AFTER_P2-16 |
| U14 | ownerWorker lines fit (hy+56/hy+98), lines shortened to 8 words, stage quieted. | AFTER_P2-11/29 |
| U15 | Type-floor sweep: flowLiquidity subs 34, proration plate 30, quoteCard chip 30, endScreen 30, room rail 26. | AFTER_P2-12/24 + crops |
| U16 | Signature host at feed scale: feedFaceScale() lift on every finance host + brass pocket square; shown on ≥3 representative scenes at 320px. | AFTER_P2-25 (3 scenes) |
| U17 | The 10–12 minute FIRST_UPLOAD_CUT ships as v1 (SHIPPING_CUT renders via --cut first); the 26-minute film unchanged. | cut build log + lengths |
| U18 | Thumbnail re-stage: character left / object center / verdict right. | AFTER_P2-13 |
| U19 | QA gate additions: text-vs-figure, legend-vs-legend, chip-vs-title checks in tools/render-check.mjs — convict the BEFORE classes, pass the AFTER build. | gate output |
| U20 | Contact budget: every finance beat declares one of {contact, pointAt, edgeTap}; the gate makes it permanent. | gate output |

Scoring: flaws x/30, upgrades y/20, total (x+y)/50. Unresolved items are
reported as such — nothing is pushed claiming a pass it cannot show.
