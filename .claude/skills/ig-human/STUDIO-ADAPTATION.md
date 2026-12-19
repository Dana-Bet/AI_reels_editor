# ig-human: adaptation for AI Content Studio

`SKILL.md` is the upstream brief. Its tools are built for English. On Hebrew text
some checks work and some read nothing, so use them as below. Paths are relative
to the repository root.

## What works on Hebrew

| Tool or check | On Hebrew | Use |
| --- | --- | --- |
| `humanize.py` invisible characters and typography (em dash to comma, curly quotes, ellipsis, arrows, bullets) | Works | Run it on every public text before hand-back: `python3 .claude/skills/ig-human/humanize.py <draft.txt> -o <clean.txt> --report`. |
| `detect.py` FINGERPRINT | Works | Must be 100 (no invisible characters, no em dashes). |
| `detect.py` BURSTINESS | Works (sentence lengths) | Aim for 55 or more on a caption or script; vary sentence length by hand. |
| `detect.py` SLOP DENSITY, SPECIFICITY, VOICE, and the overall verdict | English word lists and capital letters: they say nothing about Hebrew | Do not report them for Hebrew text. Do the Hebrew check below by hand. |
| Structural tells (flagged by `humanize.py`) | Partly (uniform length, emoji bullets, hashtag walls) | Rewrite each flagged line by hand. |

English text (an English hook line, an English alt text) gets the full upstream
process.

## Right-to-left marks

Upstream deletes the left-to-right and right-to-left marks with the other invisible
characters. Here they are needed: they keep a Hebrew line that holds an English word
or a number in the right order. Studio change in `humanize.py` and `detect.py`: LRM
(U+200E), RLM (U+200F), ALM (U+061C) and the isolates LRI, RLI, FSI, PDI
(U+2066-U+2069) are kept and not counted in FINGERPRINT. Zero-width spaces, joiners,
BOMs, tag characters and the rest are still removed. Run the tools on plain text
(`script.txt`, captions, copy lines), never on HTML or rendered files; layout
direction there comes from `dir="rtl"` (`docs/brand.md`).

## Hebrew check, by hand

Rewrite any of these that appear, keeping the meaning:

- Stock phrases: "בעולם של היום", "בעידן ה-AI", "חשוב לציין", "בואו נצלול",
  "משנה את כללי המשחק", "מהפכה", "בקלות ובמהירות", "ללא מאמץ", "הסוד ש...",
  "אל תפספסו", "עקבו לעוד".
- "זה לא רק X, זה Y" and "לא רק X אלא גם Y".
- Three items in a row where two would do.
- A one-word question line ("התוצאה?") used as a staged reveal.
- A video preamble ("בסרטון הזה אני אראה לכם").
- Abstract nouns where a number, a name, or a moment from the viewer's day would fit.

## Hand-back line

Report: artefacts removed by `humanize.py`, FINGERPRINT and BURSTINESS scores,
lines rewritten by hand. Never claim the text is "undetectable" or "human".

Scores are editing aids. They say nothing about reach, retention, or how a post will
do on Instagram, and must never be reported as if they did. Editing never changes a
verified fact or Dana's own words about her experience.
