# Migration: AI_reels_editor -> AI Content Studio

Date: 2026-12-17. Branch: `refactor/content-studio` (pushed to origin; no pull request yet).
Base: `main` at `14e9926` ("trend-style-copy: add --scene threshold to measure.mjs").

The editor's own earlier history note is kept at
`apps/content-editor/docs/MIGRATION.md` (upstream kit consolidation). This file
covers the move into AI Content Studio.

## Decision

Expand the existing repository; keep its Git root and history. The editor moved
as one unit to `apps/content-editor/` with `git mv`, so `git log --follow` works
for every file.

Reasons not to keep the editor independent were checked and not found:

- Remote `Dana-Bet/AI_reels_editor`: public, not a fork, 0 stars, 0 forks, one
  branch (`main`), no pull requests. No sign of external users.
- Licensing: one MIT license plus per-skill licenses and notices. Moving files
  inside the same repository changes nothing; `LICENSE`, `THIRD_PARTY_NOTICES.md`,
  and `licenses/` stay at the root and now say where the editor lives.
- Access: single owner; no different access needs.

One caution: `.claude-plugin/` describes the editor as an installable Claude Code
plugin (upstream author metadata). The marketplace file stays at the root and
now points at `./apps/content-editor`, so plugin installs keep working.

## Inspection summary (before)

| Item | Finding |
| --- | --- |
| Instructions | `CLAUDE.md` = `AGENTS.md` (identical; enforced by `scripts/check-kit.mjs`). `CLAUDE.local.example.md` template. No `.codex/` folder present. |
| Stack | Node >= 22, npm (lockfile v3), ES modules (`.mjs`) under a CommonJS package. Dev deps: `hyperframes` 0.7.109, `gsap` 3.14.2, `playwright` ^1.59.1. Optional Python helpers (`scripts/matte-rvm.py`, skill venvs). External tools: Chrome, ffmpeg/ffprobe, optional whisper-cli. |
| Entrypoints | `package.json` scripts: `test`, `check`, `check:skills`, `sync:skills`, `new-video`, `demo`, `preflight`, `preflight:all`, `validate-beats`, `validate:short-form`, `validate:footage`, `transcribe`, `transcribe:local`, `catalog`, `test:media`, `setup`, `inbox`. |
| Agents and skills | 17 skills in `.claude/skills/` (canonical) mirrored to `.agents/skills/` for Codex by `scripts/sync-codex-skills.mjs`. No `.claude/agents/`. No MCP config. |
| Assets | `assets/` (README art), `brands/example-brand/`, `style-library/` (406 cards), `style-templates/`, CC0 sound library and graphics inside skills, `examples/` (starter, editing, short-form). |
| Env loading | `transcribe-*.mjs` and `drive-inbox.mjs` read `.env` next to the editor root (resolved from the script location). `.env.example` lists keys. |
| Output paths | `video-projects/<slug>/renders/` per project; `tmp/` for smoke tests and inbox state. All ignored. |
| Persistent local data (ignored) | `video-projects/`, `raw-media/` (brand styles, packs, fonts), `tmp/drive-inbox/` (`state.json`, logs), `.env`, `CLAUDE.local.md`. |
| Background runtime | `scripts/drive-inbox.mjs` via Windows Task Scheduler task "Herk Edits Inbox", which runs `scripts/drive-inbox-hidden.vbs`. |
| CI | `.github/workflows/ci.yml`: `npm test`, `check-kit`, skill-mirror check at the repo root. No deployment config (the Pages workflow was removed on `main`). |
| Path model | Every editor script resolves its root from its own location (`scripts/..`), and skills use paths relative to the editor root. This is why the editor moves as a unit. |

This checkout was a fresh clone, so it had no uncommitted changes. Any
uncommitted work in your own checkout is untouched by this branch until you
switch to it; see "Your local checkout".

## What moved

Everything that made up the editor moved to `apps/content-editor/`:
`.agents/`, `.claude/skills/`, `.claude-plugin/plugin.json`, `.env.example`,
`.gitignore`, `AGENTS.md`, `CLAUDE.md`, `CLAUDE.local.example.md`,
`MOTION_PHILOSOPHY.md`, `README.md`, `RESEARCH.md`, `assets/`, `brands/`, `docs/`,
`examples/`, `llms.txt`, `package.json`, `package-lock.json`, `scripts/`,
`skills-lock.json`, `style-library/`, `style-templates/`, `tests/`.

Stayed at the root: `.github/`, `LICENSE`, `THIRD_PARTY_NOTICES.md`, `licenses/`,
`.claude-plugin/marketplace.json`.

Edited for the move (content otherwise unchanged):

- `apps/content-editor/README.md`: links to `.github/assets/`, `licenses/`,
  `THIRD_PARTY_NOTICES.md`, `LICENSE` now go up two levels.
- `apps/content-editor/docs/MIGRATION.md`: notices link.
- `apps/content-editor/CLAUDE.md` and `AGENTS.md`: a "Location" section.
- `.claude-plugin/marketplace.json`: plugin `source` -> `./apps/content-editor`.
- `THIRD_PARTY_NOTICES.md`: one paragraph on where paths are relative to.
- `.github/workflows/ci.yml`: editor job runs in `apps/content-editor`; a new
  `studio` job runs `node scripts/check-studio.mjs`.
- New root `.gitignore` (secrets, media, renders, `work/`); the editor keeps its
  own rules in `apps/content-editor/.gitignore`. Verified with `git check-ignore`:
  editor skill media and `assets/` stay trackable; `video-projects/`, `raw-media/`,
  `tmp/`, `.env`, `CLAUDE.local.md`, and `work/` stay ignored.

No imports, aliases, asset paths, templates, fonts, or tests needed changes,
because all of them are relative to the editor root.

## Added

`CLAUDE.md`/`AGENTS.md` (manager), `.claude/agents/` (7 roles), `config/agents.json`,
`config/reference-accounts.example.json`, `docs/brand.md`, `docs/workflows/`,
`examples/handoff/`, `scripts/check-studio.mjs`, `scripts/move-editor-local-data.mjs`,
root `README.md`.

Not created (documented future locations only): `apps/content-manager/` (a
standalone orchestration runtime, if one is ever needed), `packages/contracts/`
(only when two code components share the handoff schema), `packages/integrations/`
(only when an adapter is shared).

## Commands (verified)

From the repository root:

```bash
npm --prefix apps/content-editor ci
npm --prefix apps/content-editor test
npm --prefix apps/content-editor run check
npm --prefix apps/content-editor run check:skills
node scripts/check-studio.mjs
npm --prefix apps/content-editor run new-video -- <slug>
npm --prefix apps/content-editor run preflight -- video-projects/<slug>
npm --prefix apps/content-editor exec -- hyperframes lint apps/content-editor/video-projects/<slug>
cd apps/content-editor/video-projects/<slug> && npx hyperframes render -q draft -o renders/<slug>.mp4
```

`npm --prefix X run` executes inside `X`, so its arguments are editor-relative;
`npm --prefix X exec` runs in the current folder. Working inside
`apps/content-editor/` with the editor's original commands (`npm test`,
`npm run new-video -- <slug>`, ...) also works unchanged.

## Validation

Environment: Linux container, Node 22.23.5, npm 10.9.9, Google Chrome, ffmpeg
6.1.1. Not yet repeated on your machine.

| Check | Before (main) | After (branch) |
| --- | --- | --- |
| `npm test` | 11/11 pass | 11/11 pass |
| `check-kit` | 0 errors (1589 files) | 0 errors (1581 files: the 8 root files that stayed are outside the editor scan) |
| Skill mirror check | 542 files, 0 discrepancies | 542 files, 0 discrepancies |
| `node scripts/check-studio.mjs` | n/a | 7 agents, 0 errors |
| Starter demo: `new-video demo`, preflight, lint, draft render | 1920x1080, 8.0 s MP4; lint 0/0 | Re-rendered after the move: pixel-identical to the baseline (ffmpeg PSNR = inf); frame inspected |
| cut-silences + cut-mistakes edit lists on `examples/editing/source.json` | produced | byte-identical outputs (one field differs only by output folder path) |
| `npm run test:media` (applies cuts with ffmpeg) | fails: `Option not found` | fails the same way |
| Sound library search (`search.mjs`) | n/a | returns catalog entries |
| Manager-to-editor demo (`examples/handoff/`) | n/a | 1080x1920, 4.0 s H.264; preflight pass; lint 0/0; no black segments; frames at 0.3/2/3.9 s show correct Hebrew RTL text on cream |

Findings:

- `test:media` failure is pre-existing and environmental: the cut tools pass
  `-/filter_complex`, an ffmpeg 7+ option. With ffmpeg 7 it should pass; not
  verified here. Applying cuts to footage is therefore untested in this run.
- HyperFrames lint rejects `dir="rtl"` on `<html>` (`html_dir_attribute_breaks_render`:
  renders blank). Put `dir="rtl"` on text containers instead. Recorded in
  `docs/brand.md` and the `content-editor` agent.
- Not exercised (paid, credentialed, or Windows-only): ElevenLabs/OpenAI/Kie.ai
  calls, local whisper (not installed here), ghost-editor Python setups,
  `drive-inbox.mjs`, Playwright site capture.

## News carousel import

Date: 2026-12-17. Source: Dana's export of the "AI NEWS LETTER REELS" Claude
project (`ai-news-carousel-studio/`, `PROJECT_NOTES.md`, and the project brief).

What it was: a working Node app (Puppeteer-core with system Chrome, `@fontsource`
fonts, `node:test`) that turns a newsletter story into a verified Hebrew
1080x1350 carousel, plus the brief for a news-checking agent and a list of three
newsletters. It is the "agent that checks news on the sites we defined": the
checking itself ran in Claude sessions (web fetch of the feed and the primary
source), and the app stores, dedupes, checks claims, and renders.

Decisions:

- Imported as a second app, `apps/news-carousel/` (commit "Import the AI News
  Carousel Studio"), code unchanged, with its own `package.json` and lockfile. It
  was not merged into the video editor: different renderer, different output, and
  no shared code yet. No new framework or package manager.
- Not imported into Git: `output/`, `output-real/`, `runs/` (newsletter extracts,
  Dana's own photos and phone screenshots), `node_modules/`. They are ignored by
  `apps/news-carousel/.gitignore`; Dana keeps the originals.
- The site list became `config/news-sources.json`. The agent behavior was merged
  into the existing roles instead of a new agent: `news-journalist` (sources,
  dates, dedupe, `newsletter.html` and `evidence.json`), `technical-guide`
  (Superhuman AI and Ben's Bites as tool leads, real screenshots), `content-writer`
  (writing rules, draft JSON), `creative-director` (carousel style), and
  `content-editor` (runs the carousel app). No duplicate names.
- `PROJECT_NOTES.md` rules were added to `docs/brand.md`: infinitive verbs for an
  audience of women and men, English words in English, first slide explains the
  term, real screenshots only, and the existing carousel style, which takes
  precedence over the cream defaults for carousels.

Validation (same container as above):

| Check | Result |
| --- | --- |
| `npm --prefix apps/news-carousel ci` | 31 packages from the lockfile |
| `npm --prefix apps/news-carousel test` | 8/8 pass (includes the real-renderer Hebrew overflow test) |
| `npm --prefix apps/news-carousel run demo` | fictional demo story `ready`, 6 PNGs |
| Real run re-render (`runs/2026-12-17-rundown`, Claude Home Screen widgets) with `--input/--evidence/--drafts` | `ready`; all 8 slides pixel-identical to the exported originals (PSNR = inf); slides 1 and 4 inspected |
| `node scripts/check-studio.mjs` | 0 errors |

Not tested here: RSS fetch (the feed hosts are not reachable from this
environment), Gmail access for Superhuman AI (needs the sender or label and
Dana's approval), the Claude API writer and Higgsfield (not wired; mock only), and
scheduling (not active).

## Your local checkout

Git does not move ignored files. After `git switch refactor/content-studio`:

1. Pause the scheduled inbox task ("Herk Edits Inbox") first, if you use it.
2. Move local editor data (dry run, then apply). It never overwrites:
   `node scripts/move-editor-local-data.mjs` then
   `node scripts/move-editor-local-data.mjs --apply`.
   It moves `video-projects/`, `raw-media/`, `tmp/` (inbox `state.json`), `archives/`,
   `renders/`, `.env`, `CLAUDE.local.md`, and `node_modules/` into `apps/content-editor/`.
3. Or reinstall instead of moving dependencies: `npm --prefix apps/content-editor ci`.
4. Update the Task Scheduler action to
   `<repo>\apps\content-editor\scripts\drive-inbox-hidden.vbs`, then resume it.
5. `.claude/settings.local.json` at the root (if you have one) still applies to
   root sessions; copy it into `apps/content-editor/.claude/` only if you start
   sessions there.

6. For carousels, copy `runs/` (and `output-real/` if you want the earlier
   renders) from your AI NEWS LETTER REELS export into `apps/news-carousel/`. Git
   ignores both; then run `npm --prefix apps/news-carousel ci`.

Switching back to `main` before step 2 is safe; after step 2, move the data back
the same way (or keep working on the branch).

## Remote follow-ups (for your review)

The only remote change so far: the `refactor/content-studio` branch was pushed on
2026-12-17 with Dana's approval. `main`, settings, and the repository name are unchanged.

1. Open a pull request from `refactor/content-studio` into `main`.
2. Rename `Dana-Bet/AI_reels_editor` to `ai-content-studio` (Settings > General).
   GitHub redirects the old URL for clones and the web; then run
   `git remote set-url origin https://github.com/Dana-Bet/ai-content-studio.git`.
3. Optionally set the repository description, and decide whether it should stay
   public (it currently is).
4. `apps/content-editor/llms.txt` and `.claude-plugin/*.json` still point at the
   upstream `F0rger123/claude-video-editing-god-mode`; update them only if you
   publish your own plugin.
5. The editor README still lists skills removed on 2026-12-15 (pre-existing).
