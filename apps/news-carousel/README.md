# AI News Carousel Studio

Part of AI Content Studio at `apps/news-carousel/`, imported from the "AI NEWS LETTER REELS"
Claude project. The manager-side procedure, including a manual run with real
evidence and drafts, is in `../../docs/workflows/news-carousel.md`.

Hebrew Instagram carousels for "AI בגובה העיניים | מה חדש ולמה זה מעניין אותך".
One verified story → six 1080×1350 PNG slides, caption, content.json, sources.json, preview.html.

## Status (what is real, what is mock)

| Part | State |
| --- | --- |
| Manual newsletter input (HTML/text file) | Working, tested |
| RSS/Atom adapter | Written, **untested against a real feed** (none configured) |
| Email adapter | **Not built**: needs the email service name first |
| Story extraction | Working on the demo fixture's `<article>` blocks. A real newsletter needs Claude-based extraction (not wired) |
| Verification | **Mock**: demo evidence file stands in for primary sources. Live verification not wired |
| Slide text + caption | **Fixture** for the demo story. Live writing by Claude not wired (needs `ANTHROPIC_API_KEY` in env/secret store) |
| Claim → source check | Working: a fact shown as known but missing in the source blocks the story |
| Renderer (HTML/CSS → headless Chrome → PNG) | Working: Dana's light template (2026-12-20): photo cover and closing with a bottom fade, Gveret Levin handwriting + Bellefair serif, off-white inner slides, photo/screenshot cards, handwritten notes with drawn arrows, Karantina step numbers, a copyable prompt card; RTL, Latin names isolated, overflow and off-slide-note checks |
| Dedupe / revisions / resume | Working, tested (JSON state on disk) |
| Budget caps + illustration provider | **Mock provider only**; illustrations off by default, no paid calls |
| Scheduler | **Not active**. Manual run only |
| Instagram publishing | Out of scope |

## Run

```bash
npm install            # puppeteer-core + fonts; uses system Chrome (set CHROME_PATH if elsewhere)
npm run demo           # renders output/<story-id>/..., review page at output/index.html
npm test               # 8 failure-path tests
# manual run with facts fetched from primary sources and text written in a session:
node src/cli.js run --config runs/<run>/config.json --input runs/<run>/newsletter.html \
  --evidence runs/<run>/evidence.json --drafts runs/<run>/drafts
```

Outputs per story: `slides/01..06.png`, `caption.txt`, `content.json` (editable text), `sources.json` (status, sources, claim map), `preview.html`, `slides.html` (editable source of the PNGs).

Status values: `ready`, `needs_review` (missing primary source or unsupported claim, with reason), `layout_failed` (Hebrew overflow), duplicates are merged into the existing story.

## Going live: checklist

1. **Source**: newsletter name + RSS link, or an email example and which email service it arrives in.
2. **Claude access** in the environment that runs the schedule (env var / secret store, never in chat or config).
3. **Storage**: JSON state works on a persistent machine. A fresh cloud worker needs external storage.
4. **Schedule**: hourly is the proposed default. Prefer Claude cloud scheduled tasks if they can reach the source; otherwise a small persistent worker. Stays off until 1–3 are done.
5. **Budget**: only needed if paid illustrations are turned on. Template carousels cost nothing beyond Claude usage.
6. Optional: Higgsfield still images, approved static image of the digital assistant.

`config/config.example.json` is the sample config (no secrets).
