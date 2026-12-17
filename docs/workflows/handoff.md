# Handoff format (manager -> content-editor)

A small JSON file at `work/<content-id>/handoff.json`. It wraps the editor's
existing interface (a HyperFrames project in `apps/content-editor/video-projects/<slug>/`
plus its skills) and does not replace it. Example:
[`examples/handoff/handoff.example.json`](../../examples/handoff/handoff.example.json).

| Field | Meaning |
| --- | --- |
| `content_id` | Kebab-case ID; also the editor project slug. |
| `revision` | Integer, starts at 1. Increment for every re-cut. |
| `task_type` | `reel-edit`, `motion-graphic`, `title-card`, `carousel` (rendered by `apps/news-carousel/`; put the run folder in `input_assets`), ... |
| `output_format` | Container, size, duration or slide count, e.g. `{ "type": "mp4", "width": 1080, "height": 1920 }`. |
| `brief` | One paragraph: goal, audience, the single takeaway. |
| `copy` | Hebrew text exactly as it should appear: `hook`, `on_screen` lines, `caption`, `cta`. |
| `visual` | Instructions from the creative director, or a path to `visual-plan.md`. |
| `sound` | Direction or a path to `sound.md` (its `revision` must equal this handoff's); `"none"` is valid (editor default: no music unless asked). Generated audio needs `approvals.elevenlabs_audio` naming what may be generated. |
| `evidence` | List of evidence IDs (from `evidence.md`) behind on-screen claims. |
| `input_assets` | Existing files with paths relative to the repository root (footage, screenshots, logos). |
| `output_destination` | Where renders go; default `apps/content-editor/video-projects/<content_id>/renders/`. |
| `editor_operation` | What the editor must do, named after its real commands or skills, e.g. `new-video + hyperframes render`, `short-form-edit`, `cut-silences`. |
| `approvals` | What the user has approved (paid services, uploads), e.g. `"higgsfield_scenes": true` after Dana approved the scene list and its credits (`docs/workflows/cinematic-scenes.md`). Default: nothing. |
| `result` | Filled by the editor: `status`, `outputs`, `checks`, `blockers`. |

`result.status` is one of `pending`, `in-progress`, `delivered`, `blocked`,
`needs-review`. `result.outputs` lists real files that exist. `result.checks`
names each command or inspection with its outcome.

Keep the schema small. Add a field only when a real task needs it.
