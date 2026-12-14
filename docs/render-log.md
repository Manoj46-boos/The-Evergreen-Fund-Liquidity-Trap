# RENDER LOG — Vault Noir bounded proof master (first 10 streamed parts)

**Status: PROOF MASTER, NOT THE FULL FILM.** This log records exactly what was
rendered, what was verified, and what this artifact does not claim.

## 1. Scope decision

The full-film render loop (38 × 45 s segments = 28.2 min) cannot run to
completion inside one sandbox session: every session recycle kills in-flight
processes and `/tmp`. Rather than ship a silently truncated or stitched film,
the render was **bounded on purpose**: a proof master covering the first
10 streamed parts (parts 0000–0009), assembled end-to-end through the real
pipeline (compiled engine → measured TTS manifest → frame streaming → encode →
concat → voice-mix mux). The remaining parts (0010–0037) continue the same way
on a long-lived host (Kaggle) using `scripts/kaggle-render.sh`.

## 2. Root cause fixed before this render (the timing bug)

`canvas.toBuffer('raw')` returns **RGBA — 4 bytes per pixel**. The ffmpeg
raw-video input was declared `-pix_fmt rgb24` — 3 bytes per pixel. ffmpeg
therefore consumed every RGBA frame as **1.33 frames**: each "45 s" part
stretched to ~60 s and filled with byte-shifted garbage. The same defect sat
in the repo's own `scripts/kaggle-render.sh` (streaming heredoc). Fixed in
both places; the input is now declared `-pix_fmt rgba` (see the RAW PIPELINE
LAW comment in `scripts/kaggle-render.sh`). Two related fixes shipped in the
same pass:

- `FPS` default `30` → `24` (the film is authored and authenticated at 24 fps;
  a 30 fps default re-times every manifest duration against the wrong grid).
- AUDIT-PATCH M1: `CUT=first` renders now build/consume
  `.render-assets/manifest-first.json` (105 remapped TTS lines) so cut
  chapters 3/4 bind to original ch8/ch9 voice lines, not full-script
  ch3/ch4 (the F-01 master defect). The chunked mode's cut id
  (`first` → `first-upload`) is mapped as well.

## 3. What ran

| Stage | Detail |
| --- | --- |
| Engine | compiled TS build (`.render-check-build`), patched engine sources |
| Manifest | AUDIT-PATCH M1 first-upload remap — 105 lines verified |
| Streaming | `canvas → raw RGBA → ffmpeg rawvideo (rgba) → libx264` |
| Segments | 10 × 45.000 s parts (0000–0009), 1920×1080, 24 fps, CRF 28 ultrafast |
| Assembly | concat demuxer (`-c copy`) + AAC voice mix mux |
| Output | `evergreen-vault-noir-proof-first10min.mp4` — 450.000 s, 200.6 MB (kept out of git: >GitHub's 100 MB file limit) |

## 4. Verification (measured, not assumed)

| Check | Result |
| --- | --- |
| Container duration | 450.000000 s — exactly 10 × 45 s (pre-fix parts rendered 60 s) |
| Video stream | h264, 1920×1080, `r_frame_rate 24/1`, `nb_frames 10800` = 450 × 24 |
| Audio stream | AAC, 449.984 s (−16 ms AAC priming tail; full coverage) |
| Full decode | `ffmpeg -i master -f null -` completed with zero errors |
| Voice presence | mean_volume −23.4 / −22.8 / −22.8 dB at t = 100 / 300 / 430 s |
| Frame spot-checks | t = 8, 150, 292, 420, 449 s — captions are sentence-sized (Patch C1), wrapper cards hold their text (Patch L1), host limbs separate cleanly (Patch R1) |

## 5. What this master is NOT

- It is **not** the 28.2-minute film. It is the first ~7.5 minutes (through
  the opening of the four-wrappers act), cut at a segment boundary.
- Segment encodes use CRF 28 / ultrafast as a sandbox-throughput proxy. The
  canonical master path (`scripts/render-chapter.mjs`) encodes CRF 18–19.
- Part 0010 was interrupted at 26.1 s by the session boundary and was
  discarded, not padded in.

## 6. Full-film path

On a long-lived host (Kaggle, 8 GB):

```
CHUNKS=1 CUT=first HF_USER=<hf-user> bash scripts/kaggle-render.sh
```

renders the first-upload cut as nine chapter chunks (PNG-path encoder, real VO
mux) and concats them; `CUT=` (empty) renders the full 28.2-minute film the
same way. The streaming path carries the same RGBA/24fps/M1 fixes.
