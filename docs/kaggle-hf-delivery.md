# Kaggle render + Hugging Face delivery (Upgrade 10 / D-33)

Free-tool delivery path for the film: render on a free Kaggle CPU session, upload
the finished MP4 to Hugging Face. No paid service, no manual editing.

Measured basis (this sandbox, 2 vCPU): **0.60 s/frame at the full 1920x1080/24 grid**
through the production `drawFrame` + H.264 CRF 19 path (`render-clip.mjs` /
`render-chapter.mjs` — the same loop `render-master.mjs` spawns per chapter).

| Cut | Frames @24fps | Wall time at 0.60 s/frame | Sessions |
|---|---|---|---|
| first-upload (shipping default, 4 chunks, 7.9 min) | 11,384 | ~1.9 h | 1 Kaggle CPU session |
| full film (28.1 min, 9 chunks) | 40,510 | ~6.8 h | 1 session (12 h limit) or 2 with `--from` resume |

## Cell 1 — runtime deps (CPU suffices)

```bash
!apt-get -qq update > /dev/null && apt-get -qq install -y ffmpeg > /dev/null
!pip -q install huggingface_hub
!git clone --depth 1 https://github.com/Manoj46-boos/The-Evergreen-Fund-Liquidity-Trap.git film
%cd film
# minimal deps only — do NOT run the full package.json install
!npm install --no-save --ignore-scripts --no-audit --no-fund canvas@3.2.3 typescript@5 mp4-muxer @types/node
!cd node_modules/canvas && npx prebuild-install -r napi || npm rebuild canvas
```

## Cell 2 — voiceover manifest (one online pass, then cached)

```bash
# Either run the precache (needs outbound net to the Edge TTS endpoint):
!node scripts/precache-tts.mjs
# Or upload your local .render-assets/ as a Kaggle Dataset and copy it in:
# !cp -r /kaggle/input/evergreen-assets/.render-assets .render-assets
```

## Cell 2b — BLOCKING gates before the render loop (U4/U7, report Part 4)

The gates now BLOCK the master: render-master.mjs runs tools/style-gate.mjs
as a pre-flight and refuses to start red. Run it here too, so a red frame
never burns a 6-hour Kaggle session:

```python
import subprocess, sys
r = subprocess.run(["node", "tools/style-gate.mjs"], cwd="film")
if r.returncode != 0:
    sys.exit("style-gate RED — fix frames before rendering")
```

## Cell 3 — render the shipping cut with resume (chunk = chapter, skip-if-exists)

`--cut first-upload` is the D-33 shipping default (4 chapter chunks). The full
28.5-minute film is `--cut full` with chunks 1..9.

U1 (report Part 3 — THE VOICEOVER ALIGNMENT GATE): Cell 3 REBUILDS the cut
manifest before rendering and runs the alignment gate first — a stale tracked
manifest-first.json (the F-28 class: the last two beats speaking each other's
lines) never reaches a render.

```python
import subprocess, pathlib, time
# U1: rebuild the cut manifest from the full manifest, then gate it.
subprocess.run(["node", "scripts/build-manifest-first.mjs", "--force"], check=True)
subprocess.run(["node", "tools/vo-alignment-gate.mjs", "--cut", "first-upload"], check=True)
for ch in range(1, 5):            # first-upload cut ships as 4 chapter chunks
    out = pathlib.Path(f"download/master/chunk-{ch:02d}-*.mp4")
    if out.parent.exists() and list(out.parent.glob(f"chunk-{ch:02d}-*.mp4")):
        print("resume:", out); continue
    t0 = time.time()
    subprocess.run(["node", "--max-old-space-size=4096", "scripts/render-master.mjs",
                    "--from", str(ch), "--to", str(ch), "--cut", "first-upload",
                    "--fps", "24", "--crf", "19"], check=True)
    print(f"chunk {ch} done in {(time.time()-t0)/60:.1f} min")
```

(`render-master.mjs` stitches the chunks losslessly and locks loudness to
-14 LUFS at the master mux once the last chunk is rendered; re-running it with
all chunks present is a no-op.)

## Cell 4 — upload the finished MP4 to Hugging Face

```bash
!ffmpeg -y -f concat -safe 0 -i <(for f in download/master/chunk-*.mp4; do echo "file '$PWD/$f'"; done) -c copy master-first-upload.mp4 2>/dev/null || \
  bash -c 'for f in download/master/chunk-*.mp4; do echo "file \"$PWD/$f\""; done > list.txt && ffmpeg -y -f concat -safe 0 -i list.txt -c copy master-first-upload.mp4'
```

```python
# U7: the HF token comes from KAGGLE SECRETS at runtime — it is never
# written into code, notebooks or logs (add it under Add-ons → Secrets).
from kaggle_secrets import UserSecretsClient
from huggingface_hub import HfApi
import os
sec = UserSecretsClient()
os.environ["HF_TOKEN"] = sec.get_secret("HF_TOKEN")
api = HfApi(token=os.environ["HF_TOKEN"])
api.upload_file(
    path_or_fileobj="master-first-upload.mp4",
    path_in_repo="evergreen-fund/first-upload-cut.mp4",
    repo_id="YOUR_USER/evergreen-fund-renders",   # create the repo (dataset) first
    repo_type="dataset",
)
```

## What must not regress

- Resolution/FPS: the design grid is 1920x1080 and the master encodes at 24 fps,
  H.264 CRF 19 (encode.ts / render-chapter.mjs — verified by ffprobe on the smoke
  chunk and the 1080p render proof).
- Language: English (US), the Edge-TTS "Andrew" voice, per-beat direction — the
  pre-cached manifest (.render-assets/) is what makes cell 2 instant offline.
- Length: the cut structure (FIRST_UPLOAD_CUT / full SCRIPT) defines duration; the
  upgrade passes re-sequenced beats but did not change the cut definitions.
