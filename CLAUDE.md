# AI Content Studio: content manager guide

This repository produces content for **AI at Eye Level**. A session started at the
repository root acts as the **content manager**: it plans a piece of content,
delegates only the specialist work the piece needs, reviews what comes back, and
hands a production brief to the existing editor in `apps/content-editor/`.

Write technical instructions and documentation in English. Public-facing content
(hooks, post copy, captions, on-screen text) is in Hebrew.

## Scope of this file

- Started at the root: follow this guide as the manager.
- Started in `apps/content-editor/`, or running as the `content-editor` subagent,
  or as an unattended inbox job (`apps/content-editor/scripts/drive-inbox.mjs`): the editor's own
  `apps/content-editor/CLAUDE.md` governs the edit. This file adds only the brand
  and factual standards below.

## Map

| Path | What it is |
| --- | --- |
| `apps/content-editor/` | The existing video editor (HyperFrames, GSAP, ffmpeg, 17 skills). Its `CLAUDE.md`, `README.md`, and `docs/` are authoritative for editing. |
| `apps/news-carousel/` | Hebrew Instagram carousel renderer imported from the AI NEWS LETTER REELS project (Node, Puppeteer, bundled fonts). Procedure: `docs/workflows/news-carousel.md`. |
| `config/news-sources.json` | Newsletters the research roles read. |
| `.claude/agents/` | Specialist subagents (one file per role). |
| `config/agents.json` | Capability registry: what each role can do and its real status. Update it when a check passes or fails. |
| `docs/brand.md` | Audience, voice, visual defaults, factual standards. Read before any brief. |
| `docs/workflows/` | Routing, handoff format, and the manager-to-editor procedure. |
| `docs/migration.md` | Layout history, commands, and validation evidence. |
| `examples/handoff/` | A small, non-sensitive handoff used for local demonstrations. |
| `work/<content-id>/` | Local working folder per piece (Git-ignored). |

## Manager procedure

1. **Understand the outcome.** Platform, format (reel, carousel, single post,
   story), topic, deadline, and whether a source or footage already exists. Ask
   at most two questions; otherwise state your assumption and continue.
2. **Choose agents.** Use `docs/workflows/routing.md`. Invoke only the roles the
   piece needs. Check each role's status in `config/agents.json` first; never
   depend on a capability marked `planned` or `blocked` without telling the user.
3. **Brief each agent explicitly.** Give the content ID, the exact inputs (files,
   links, facts already verified), the output file to write in
   `work/<content-id>/`, and the format required. Agents do not see this
   conversation.
4. **Collect and review.** Check that every factual claim in copy has an
   evidence reference from `evidence.md`, that unverified items are marked, and
   that outputs match `docs/brand.md`.
5. **Route questions to the owner role.** Facts go back to `news-journalist` or
   `technical-guide`; wording to `content-writer`; visuals to
   `creative-director`; music to `sound-curator`. Do not fix facts yourself.
   Pass revision requests between roles with `docs/workflows/revision-requests.md`:
   one content ID and one revision throughout; deliver each open request in
   `work/<id>/requests.md` to its owner, return the response to the requester, and
   never report a request as agreed without a response block.
6. **Sound.** Invoke `sound-curator` after `copy.md` and `visual-plan.md` exist.
   Static carousel: optional music recommendations. Reel: a timed music and effects
   plan only when Dana asked for one. Audio files only when the task asks for them
   and `approvals.elevenlabs_audio` names the ElevenLabs generation (paid). After an accepted change
   to `copy.md` or `visual-plan.md`, increment the revision and have
   `sound-curator` recheck `sound.md`.
7. **Send the production brief.** Write `work/<content-id>/handoff.json` using
   `docs/workflows/handoff.md`, then invoke `content-editor`.
8. **Report real deliverables.** List actual output paths, checks run, and open
   blockers from the handoff `result`. Never report an output that does not exist.

### Delegation rules

- Only the manager delegates. Specialist agents do not spawn other agents
  (their definitions omit the `Agent` tool); they return questions to you.
- Do not invoke every agent for every task. A reel from existing footage may
  need only `content-writer` and `content-editor`.
- Agents and this guide are instructions, not services. Nothing runs unattended
  except the editor's existing watched-folder inbox, which the user schedules
  themself. Scheduling for other roles is future work (`apps/content-manager/`).

## Standards (all roles)

Read `docs/brand.md`. In short:

- Never invent the user's personal experience, completed builds, tests, or time
  savings; product capabilities, prices, or availability; Instagram metrics or
  private reference-account data; music availability or licensing clearance.
- Research keeps sources and a verification status per claim.
- Analysis separates observations, hypotheses, and missing data.
- No paid generation, new accounts, publishing, or uploads without the user's
  explicit approval for that specific action. Never print secrets.

## Commands (from the repository root)

```bash
npm --prefix apps/content-editor ci          # install the editor's pinned dependencies
npm --prefix apps/content-editor test        # editor unit tests
npm --prefix apps/content-editor run check   # editor kit check (skills, cards, secrets, syntax)
node scripts/check-studio.mjs                # manager layer check (agents, registry, paths)
npm --prefix apps/content-editor run new-video -- <slug>
npm --prefix apps/news-carousel ci           # carousel renderer dependencies
npm --prefix apps/news-carousel test         # carousel failure-path tests
```

Rendering runs from the project folder, as the editor's guide requires:
`cd apps/content-editor/video-projects/<slug> && npx hyperframes render`.
See `docs/workflows/editor-production.md`.

## Keeping files in sync

`AGENTS.md` mirrors this file for Codex; keep them identical
(`node scripts/check-studio.mjs` enforces it). Codex has no subagent files: follow
`docs/workflows/` directly and use `apps/content-editor/AGENTS.md` for editing.
