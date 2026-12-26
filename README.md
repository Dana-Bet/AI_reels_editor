# AI Content Studio

Content production for **AI at Eye Level**: practical AI, in Hebrew, for working
women, women in tech, and mothers.

A Claude Code session at the repository root acts as the **content manager**. It
coordinates specialist agents (research, writing, analysis, creative direction,
sound) and sends production briefs to the existing video editor.

| Path | Purpose |
| --- | --- |
| [`apps/content-editor/`](apps/content-editor/README.md) | The video editor (HyperFrames, GSAP, ffmpeg, editing skills). |
| [`CLAUDE.md`](CLAUDE.md) | Manager instructions (`AGENTS.md` mirrors it). |
| [`.claude/agents/`](.claude/agents/) | Specialist agent definitions. |
| [`config/agents.json`](config/agents.json) | Capability registry with real status. |
| [`docs/brand.md`](docs/brand.md) | Audience, voice, visual defaults, factual standards. |
| [`docs/workflows/`](docs/workflows/) | Routing, handoff, manager-to-editor procedure. |
| [`docs/migration.md`](docs/migration.md) | How this repository was reorganized and validated. |
| [`examples/handoff/`](examples/handoff/) | A small demo handoff (Hebrew title card). |

## Quick start

Requires Node 22+, Chrome, ffmpeg 7+, whisper.cpp, yt-dlp, and Python 3; see
[`docs/tools.md`](docs/tools.md) (cloud setup: `scripts/setup-cloud-tools.sh`).

```bash
npm --prefix apps/content-editor ci
npm --prefix apps/content-editor test
node scripts/check-studio.mjs
```

Then start Claude Code at the root and describe the content you want, or try the
demo in [`docs/workflows/editor-production.md`](docs/workflows/editor-production.md).

Licensing: [`LICENSE`](LICENSE) (MIT), [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md),
and [`licenses/`](licenses/).
