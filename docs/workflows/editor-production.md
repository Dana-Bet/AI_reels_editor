# Manager-to-editor production

The verified path from a brief to a real file. Commands run from the repository
root unless a `cd` is shown. Verified on 2026-12-17 with the demo handoff in
`examples/handoff/` (see `docs/migration.md`, "Validation").

## 1. Prepare

```bash
npm --prefix apps/content-editor ci        # once per checkout or lockfile change
mkdir -p work/<content-id>
```

The manager writes `work/<content-id>/handoff.json` (`docs/workflows/handoff.md`)
after reviewing the copy, visual plan, and sound direction it needs.

## 2. Editor run (the `content-editor` agent)

```bash
npm --prefix apps/content-editor run new-video -- <content-id>
# build or edit apps/content-editor/video-projects/<content-id>/index.html per the brief
npm --prefix apps/content-editor run preflight -- video-projects/<content-id>
npm --prefix apps/content-editor exec -- hyperframes lint apps/content-editor/video-projects/<content-id>
cd apps/content-editor/video-projects/<content-id>
npx hyperframes render -q draft -o renders/<content-id>-r<revision>.mp4
```

Note the path forms: `npm --prefix ... run` runs inside `apps/content-editor/`, so
its arguments are relative to the editor; `npm --prefix ... exec` runs in the
current folder, so its arguments are relative to the repository root.

For footage edits the operation is a skill pipeline instead (for example
`cut-silences` -> `cut-mistakes` -> `short-form-edit`), as described in
`apps/content-editor/docs/WORKFLOW.md` and `apps/content-editor/docs/SHORT-FORM.md`.

## 3. Inspect and report

```bash
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact <render>.mp4
ffmpeg -v error -ss <t> -i <render>.mp4 -frames:v 1 work/<content-id>/frame-<t>.jpg
```

Look at the frames (hook, transitions, end). Then fill `result` in the handoff
and report the actual paths. Renders stay in the Git-ignored project folder.

## Try the demo

```bash
npm --prefix apps/content-editor run new-video -- demo-title-card
cp examples/handoff/title-card/index.html examples/handoff/title-card/DESIGN.md apps/content-editor/video-projects/demo-title-card/
# set "width": 1080, "height": 1920 in apps/content-editor/video-projects/demo-title-card/meta.json
npm --prefix apps/content-editor run preflight -- video-projects/demo-title-card
npm --prefix apps/content-editor exec -- hyperframes lint apps/content-editor/video-projects/demo-title-card
cd apps/content-editor/video-projects/demo-title-card && npx hyperframes render -q draft -o renders/demo-title-card-r1.mp4
```

Expected: a 4-second 1080x1920 H.264 file with a Hebrew title on cream.

## Not yet available

- Carousel (multi-image) output: planned. HyperFrames can export
  `--format png-sequence`, but no carousel template or slide-per-image workflow
  exists yet.
- Scheduled or background runs for roles other than the editor inbox: future work.
