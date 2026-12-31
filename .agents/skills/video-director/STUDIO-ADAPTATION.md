# Studio adaptation (Dana's reels)

Vendored from https://github.com/SallyRS/video-director (MIT), commit
`bb473181f890d9a49a9e3b073c4a279e6dcf59c5` (v1.9.0), reviewed 2026-12-31 before
install. Upstream files are unchanged except one pointer line at the top of
`SKILL.md`. Where this file and upstream differ, this file wins.

## Where it fits

- Upstream is built for motion-graphics films. Dana's reels are mostly her
  talking to camera with inserts between her parts. Use type **Social short**
  and borrow from **Live-action story ad** for story reels; her footage leads.
- **After stage 6 (storyboard), run the `grill-me` skill** before stage 7.
  Nothing is animated, generated or built until that interview ends and Dana
  confirms.
- Skip stages Dana already settled: a script approved on the plan page is
  stage 2 locked; a look she already chose is stage 5 done.

## Dana's rules (override upstream defaults)

- Read the post's row on the plan page "התכנית שלי" and the project memory
  (captions style, covers, content preferences, reel quality checklist) before
  stage 1. Every change also updates the plan page row, old value saved first.
- Captions: the locked spec in `apps/content-editor/brands/dana-ai-eye-level/`
  unless the reel has its own agreed variant. Captions are what she actually
  says. Never over her face. No yellow, cream, peach or orange on or behind
  text.
- Never colour-grade or relight her footage yourself.
- No AI-generated scenes of her for personal posts; face swaps only when she
  asks.
- Every reel ends with a keyword CTA, on screen and in the caption, and the
  promised thing must exist.
- Higgsfield: prefer free website runs; say the credit cost before any API run.

## Upstream features that need her OK each time

- `scripts/watch_cut.py` uploads a cut to Google's Gemini API. Never run it on
  footage of Dana or her family without asking in that moment.
- `real-sfx/scripts/hear.py install` (about 3.1 GB) and `listen.py` model
  downloads: ask first. `listen_page.py --lan` opens a page to the home
  network: don't use `--lan`.
- `real-sfx/` here is upstream's own copy. The studio's main sound skill is
  `.agents/skills/real-sfx`; use that one for sound work.
- Vendored `.mp3` sounds under `real-sfx/vendor/` are not committed (the repo
  ignores audio); run `real-sfx/scripts/setup.py` locally only if needed.
