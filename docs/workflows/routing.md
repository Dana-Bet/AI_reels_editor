# Task routing

The manager picks the smallest set of roles that produces the requested output.
Check `config/agents.json` before relying on a capability.

| Request | Roles, in order | Notes |
| --- | --- | --- |
| News carousel from a configured newsletter | `news-journalist` -> `content-writer` -> `creative-director` -> `content-editor` (carousel) | Sources: `config/news-sources.json`. Procedure: `docs/workflows/news-carousel.md`. Unverified stories stay `needs_review`. |
| News reel or video from a newsletter issue | `news-journalist` -> `content-writer` -> `creative-director` -> (`sound-curator`) -> `content-editor` | Journalist must mark each claim's status before writing starts. |
| "What new AI thing should we teach?" (weekly, Sundays 09:00 Israel time) | `technical-guide` in scout mode | 5 ranked topics in `work/tool-leads/<date>.md`, including open source; Dana picks the topic and the format. |
| Tool tutorial (reel or carousel) | `technical-guide` -> `content-writer` -> `creative-director` -> (`sound-curator` for reels) -> `content-editor` | Steps the guide could not reproduce are labeled as such. Needs Dana's real screenshots and a result slide. |
| Edit the user's own talking-head footage | `content-editor` (optionally `content-writer` for hook and caption text) | Editor skills handle cuts, captions, motion, and SFX. |
| Reel with cinematic scenes between Dana's explanation clips | `creative-director` (plans `scenes.json`) -> Dana approves scenes and credits -> `content-editor` (generates with Higgsfield, cuts in) | Procedure: `docs/workflows/cinematic-scenes.md`. Uses Dana's Higgsfield Plus credits. |
| Re-cut or revise an existing output | owner of the issue -> `content-editor` | Increment `revision` in the handoff. |
| "What is working on my feed?" | `feed-analyst` | Weekly, from the official Instagram API (`docs/workflows/feed-analysis.md`). No scraping. |
| Hooks, captions, or CTA only | `content-writer` | Provide verified facts or say there are none. |
| Music or sound direction for a reel | `sound-curator` | Bundled CC0 library first; anything else is marked unverified for licensing. |

## Hand-back rules

- Every specialist writes its file in `work/<content-id>/` and replies with:
  the path, a 3-5 line summary, open questions for the manager, and blockers.
- A specialist that needs information from another role asks the manager; it
  does not invoke another agent.
- The manager reviews before the next role starts. A factual gap returns to the
  research role that owns it.

## Working files (per content ID)

| File | Written by |
| --- | --- |
| `work/<id>/request.md` | manager: the outcome, audience, platform, constraints |
| `work/<id>/evidence.md` | `news-journalist` or `technical-guide` |
| `work/<id>/tutorial.md` | `technical-guide` |
| `work/feed-<date>/feed-analysis.md` | `feed-analyst` |
| `work/<id>/copy.md` | `content-writer` |
| `work/<id>/visual-plan.md` | `creative-director` |
| `work/<id>/sound.md` | `sound-curator` |
| `work/<id>/handoff.json` | manager, then `content-editor` fills `result` |

Content IDs are lowercase kebab-case with a date prefix, for example
`2026-12-17-claude-projects-tip`. The same string is used as the editor project
slug, so it must match `^[a-z0-9]+(?:-[a-z0-9]+)*$`.
