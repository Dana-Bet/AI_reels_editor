# Instagram skill pack (ig-*)

Thirteen writing and analysis skills in `.claude/skills/ig-*`, vendored from
**Jake Schincariol, github.com/Jakeschincariol/instagram-agent-skill**, MIT,
**v1.0.0, commit `d03c56b`** (2026-09-13). Each folder keeps the upstream
`LICENSE`. The upstream `templates/voice.md` sits in `ig-reel/templates/`.
The files are unchanged; studio rules live here and in the agent definitions.

## Safety review (2026-12-31, before install)

Read in an isolated folder; nothing was run.

- 13 `SKILL.md` files, 7 Python scripts, 4 JSON data files. The scripts import
  only the standard library (`argparse`, `json`, `re`, `os`, `sys`,
  `statistics`, `textwrap`, `unicodedata`). No network, no `subprocess`, no
  `eval`/`exec`, no reading of credentials or files outside their arguments.
  `swipe.py` writes only the `--out` path it is given.
- No hidden Unicode (bidi or tag characters) in any file. No MCP server, no
  hooks, no `allowed-tools` escalation in the plugin manifest.
- The instructions forbid posting, liking, following, auto-DMs, logging in to
  Instagram, asking for a password, and scraping. `ig-viral` reads public pages
  only through a browser the user is already signed in to, with the user present.
- Not installed: the SocialMaker skill (androskent-cell/instagram-claude-skill),
  which ships an MCP connector to `socialmaker.ai/mcp` that asks for Instagram
  OAuth access to a third-party company; and the Automations.app pack, which is
  generic post templates that add nothing over the studio's own writers.

To update: diff a fresh clone against this commit, review again, then replace.

## Studio rules (override the pack)

1. **Hebrew text: never let `humanize.py` rewrite it.** Its invisible-character
   pass deletes RIGHT-TO-LEFT MARK, LEFT-TO-RIGHT MARK and ZERO WIDTH JOINER,
   which breaks mixed Hebrew/English lines and joined emoji. Use
   `humanize.py --report` or `detect.py` for a reading only, and apply changes
   by hand. The slop lexicon and `hookscore.py` are English-tuned: on Hebrew,
   treat their numbers as hints, not grades. `caption.py` truncation preview is
   fine for Hebrew.
2. **State files.** Where a skill says `~/.claude/instagram/<file>`, use
   `work/instagram/<file>` (ignored by Git). Cloud runs also copy it to
   `/mnt/project-files/feed-analyst/instagram/<file>`, which outlives sessions.
3. **Brand wins.** `docs/brand.md`, Dana's locked caption style, carousel look
   (bordeaux + white, no orange) and her growth rule (value, no bought
   followers, no engagement tricks) override the pack's examples and defaults.
4. **Nothing goes out automatically.** Comments, replies and DMs are drafts Dana
   sends herself. Posting stays in Buffer under Dana's control.
5. **Data before taste.** Feed-analyst numbers come from the official API pull
   (`scripts/instagram-pull.mjs`); `ig-viral` browsing is a manual extra, only
   with Dana present.

## Who uses which skill

| Skill | Role | Use |
| --- | --- | --- |
| `ig-audit` | feed-analyst | Weekly post ranking: outlier multiple, sends and follows per reach, hold at 3 s |
| `ig-viral` | feed-analyst | Reference accounts ranked against their own median; swipe file |
| `ig-profile` | feed-analyst | Monthly profile score and bio/highlights rewrite proposal |
| `ig-plan` | feed-analyst, manager | Weekly plan check and 10 accounts for Dana to engage with by hand |
| `ig-reel` | content-writer | Scored hook options and a timed beat sheet |
| `ig-caption` | content-writer | Caption check, feed truncation preview, keywords, hashtag cap |
| `ig-carousel` | content-writer, creative-director | Cover and slide copy (visuals stay with the studio renderer) |
| `ig-story` | content-writer | Daily story sequence, polls, keyword funnel |
| `ig-repurpose` | content-writer | One long piece into a week of reels and carousels |
| `ig-human` | content-writer | AI-phrasing check (rule 1 above) |
| `ig-comment`, `ig-reply`, `ig-dm` | manager | Drafts for Dana to send by hand |
