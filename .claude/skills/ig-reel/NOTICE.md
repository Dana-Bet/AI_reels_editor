Copied from github.com/Jakeschincariol/instagram-agent-skill, path skills/ig-reel
(commit d03c56bb598be770c60b201f94237e5d1a4268a6), 2026-12-17.

License: MIT, Copyright (c) 2026 Jake Schincariol (`LICENSE` in this folder).

`beats.py` has one studio change: its word pattern also counts Hebrew letters (U+05D0-U+05EA) and geresh/gershayim, so a Hebrew script gets real timings instead of near zero. The line is marked with a comment. Every other file is unchanged.

Studio rules for using it here (Hebrew, Dana's voice, paths that exist in this
repository) are in `STUDIO-ADAPTATION.md`. Where the two differ, the adaptation
file and `docs/brand.md` win.
