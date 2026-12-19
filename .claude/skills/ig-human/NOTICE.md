Copied from github.com/Jakeschincariol/instagram-agent-skill, path skills/ig-human
(commit d03c56bb598be770c60b201f94237e5d1a4268a6), 2026-12-17.

License: MIT, Copyright (c) 2026 Jake Schincariol (`LICENSE` in this folder).

`humanize.py` and `detect.py` have one studio change each: Hebrew direction marks
(LRM, RLM, ALM, isolates U+2066-U+2069) are kept and not scored as artefacts. The
lines are marked with comments. `SKILL.md` and `slop.json` are unchanged.

Studio rules for using it here (Hebrew, Dana's voice, paths that exist in this
repository) are in `STUDIO-ADAPTATION.md`. Where the two differ, the adaptation
file and `docs/brand.md` win.
