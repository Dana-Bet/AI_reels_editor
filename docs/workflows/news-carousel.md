# News carousel (AI NEWS LETTER REELS workflow)

Turns one newsletter story into a 1080x1350 Hebrew Instagram carousel with
`apps/news-carousel/` (imported from the "AI NEWS LETTER REELS" project). Verified
on 2026-12-17 by re-rendering the real "Claude Home Screen widgets" carousel:
all 8 slides were pixel-identical to the originals.

The app does not fetch, verify, or write by itself yet (live mode is not wired).
In a manual run, the agents produce its three inputs and the app renders them.

## Run folder

`apps/news-carousel/runs/<run-id>/` (Git-ignored, because it holds newsletter
copies, personal photos, and screenshots). `run-id` = `<date>-<newsletter-slug>`.

| File | Written by | Format |
| --- | --- | --- |
| `newsletter.html` | `news-journalist` | Extract of the issue: `<meta name="newsletter-name">`, `<meta name="newsletter-date">`, then one `<article data-company data-product data-announcement>` per selected story with `<h2>`, `<p>`, and the story's links. |
| `evidence.json` | `news-journalist` | `{ "redirects": {tracking URL: canonical URL}, "pages": { canonical URL: { "kind", "publisher", "published", "facts": {key: value or null} } } }`. `kind` must be `official_announcement`, `documentation`, `release_notes`, or `primary_research` to count as primary. Unknown facts are `null`, never guessed. |
| `drafts/<story-id>.json` | `content-writer` (+ `creative-director` for `theme`, photos, shots) | `theme` + `slides[]` + `caption`. Slide types: `hook`, `what_changed`, `use_case`, `step`, `limits`, `closing`. `[[...]]` marks the highlighted phrase. Every factual slide lists `claims` (fact keys from `evidence.json`); `limits` rows carry `verified: true/false`. See `apps/news-carousel/fixtures/demo-drafts/` for a complete example. |
| `photos/` + `photos/CREDITS.md` | `creative-director`, with files Dana supplies | Dana's own photos and real screenshots, plus free-licensed stock with credits. Never invented screenshots. |
| `config.json` | `content-editor` | Copy of `apps/news-carousel/config/config.example.json` with `"mode": "manual"` and its own `storage` paths. |

`<story-id>` is `company-product-announcement` lowercased and hyphenated, as
`src/extract.js` computes it (for example `anthropic-claude-home-screen-widgets`).

## Render (the `content-editor` agent)

```bash
npm --prefix apps/news-carousel ci          # once
cd apps/news-carousel
R=runs/<run-id>
node src/cli.js run --config $R/config.json --input $R/newsletter.html --evidence $R/evidence.json --drafts $R/drafts
```

Outputs per story in the config's `output_dir`: `slides/01..NN.png`, `caption.txt`,
`content.json`, `sources.json`, `preview.html`, `slides.html`, plus `index.html`
for review. Status: `ready`, `needs_review` (missing primary source, or a claim
shown as known that the source does not support), `layout_failed` (Hebrew
overflow). A rerun skips newsletters already processed in the same state file;
use a new `state_path` to re-render on purpose.

Then open the PNGs and check RTL, line breaks, English names inside Hebrew, and
that every number or availability fact matches `evidence.json`.

Demo (fictional fixture, marked as a demo on every slide): `npm --prefix apps/news-carousel run demo`.
Tests: `npm --prefix apps/news-carousel test`.

## Not connected yet

- RSS fetch from a schedule, Gmail filter for Superhuman AI, Claude API writer,
  Higgsfield illustrations, scheduling, and Instagram publishing. See
  `config/agents.json` and `apps/news-carousel/README.md`.
