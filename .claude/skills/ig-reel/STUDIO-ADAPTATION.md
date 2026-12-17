# ig-reel: adaptation for AI Content Studio

`SKILL.md` is the upstream brief. Its craft rules apply here. The items below
replace the parts that assume an English creator working alone. Where they
differ, this file and `docs/brand.md` win. Paths are relative to the repository root.

## Who uses which part

| Part of SKILL.md | Used by |
| --- | --- |
| Hooks off `hooks.json`, spoken script, one idea per reel, numbers over adjectives, cut the intro, one ask, the loop | content-writer |
| On-screen text as a separate script (6 words or fewer per card, hook card at frame 1) | content-writer writes it, creative-director places it |
| Safe zone, change the frame every beat, burned-in captions | creative-director |

## Replacements

| Upstream | Here |
| --- | --- |
| `~/.claude/instagram/voice.md` (ask for three reels and write it) | `docs/brand.md` is the voice profile. Do not create files in the home folder. |
| `~/.claude/instagram/swipe.md` (from `/ig-viral`) | Not installed. The feed-analyst's findings, when the manager passes them, play this role. |
| 15 to 45 seconds | Dana's default is 30 to 60 seconds, 8 to 10 beats (`.claude/agents/content-writer.md`). |
| `hookscore.py` and the "under 50" rule | English only: on Hebrew it reads one word and no stakes. Do not run it on Hebrew hooks. Pick 3 hooks from 3 different `hooks.json` formulas, and check each by hand against the script's five tests (5 to 12 words, a concrete marker, something at stake, payload early, speaks to "you"). Name the formula next to each hook. |
| `beats.py` | Works on Hebrew (studio patch, see `NOTICE.md`). Write the "Dana says" lines one beat per line to a scratch file and run `python3 .claude/skills/ig-reel/beats.py <file> --target <seconds> --wpm 150`. 150 wpm is an assumption for Hebrew until Dana's rate is measured from a real recording (word timestamps in the editor's transcript); then use that. |
| beats.py flags | Advisory. "Hook past 3 s": shorten the spoken hook or let the cover line carry it from frame 1. "Beat over 4 s": the creative director changes the frame inside the beat (split layout, capture, caption card); Dana's full sentences stay. "No loop": echo one word from the hook in the last line when it reads naturally. On Hebrew, two flags are unreliable: "nothing concrete" only sees digits and English capitals, and the loop check counts Hebrew function words (את, עם) as a match; judge both by hand. Report the flags you kept and why. |
| Step 6 "Print the block" (script in a fenced block, on-screen list, "REEL READY") | Two files: `script.txt` holds only the words Dana says, in plain paragraphs (no titles, labels, Markdown, stage directions, or notes); `copy.md` holds hooks, on-screen text, pictures, timing, evidence, and checks. See `.claude/agents/content-writer.md`. |
| The "yes" log to `~/.claude/instagram/log.md` | Not used. Report hook formula, beats.py length and flags, and the ig-human result in the hand-back. |
| `/ig-caption` | Not installed. The caption follows `.claude/agents/content-writer.md`. |
| Safe zone (1080x1920: nothing above y=230 or below y=1440, right 230 px clear) | Applies to every on-screen card and caption. The light cream card look in `docs/brand.md` stays; captions never cover Dana's mouth. |
| `{{your number}}` for unknown figures | Same rule, written as the studio's placeholder for Dana's own result (`[Dana, ...]`). Never invent a number. |
| "Never publish" | Same. Nothing is posted or uploaded. |

## Scores and format

- `beats.py` timings and flags, and any hook check, are editing aids. They do not
  predict views or retention and are never reported as evidence that a reel will do well.
- If the idea looks like a carousel, say so in Open questions; keep the reel Dana asked for.

## Hebrew notes

- Every spoken line is natural Hebrew Dana can say aloud, with infinitive verbs
  (`docs/brand.md`). Upstream advice about contractions does not apply.
- The upstream examples are English and about business. Use the formulas, not the
  examples: Dana's audience opens on an everyday moment (`content-writer.md`).
