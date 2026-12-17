# ig-carousel: adaptation for AI Content Studio

`SKILL.md` is the upstream brief. Its craft rules apply here. Where it differs from
this file or `docs/brand.md`, those win. Paths are relative to the repository root.

## Who uses which part

| Part of SKILL.md | Used by |
| --- | --- |
| Carousel or reel decision, slide structure, cover of 6 words or fewer, 25 words at most under a headline, recap slide, one CTA, alt text | content-writer |
| Grid crop margin, slide numbers, handle on every slide, type size, one accent colour | creative-director |

## Slide order here

Dana's rules come first, the upstream shape fills the gaps:

| Upstream | Here |
| --- | --- |
| 6 to 10 slides | The slide count Dana asked for. Without one, 6 to 8 (`docs/brand.md` carousel template). |
| 1 Cover | Cover: the hook, 6 words or fewer, plus one line of promise. |
| 2 The stake | "What is it?" slide: explains the basic term (Dana's rule). It must stand on its own, because Instagram can show it first, so open it with why it matters in one line. |
| 3 to N, one idea per slide | Steps (one step per slide, Dana's real screenshot), then Result and Limits. |
| N+1 Recap | Add a recap only when there are 3 or more steps: the steps as a short list a viewer can screenshot. It can share a slide with Limits when the deck would pass 8. |
| Last CTA | Closing / CTA slide: one action (save, try one step, or comment a keyword). |

News carousels keep their draft slide types (`docs/workflows/news-carousel.md`);
the rules above shape the words inside them.

## Layout notes for the creative director

- Build size 1080x1350. Keep cover text clear of the outer 120 px on every side
  so the profile grid crop does not cut it.
- Slide numbers: the `docs/brand.md` counter pill (top left, LTR digits).
- Handle on every slide, small, in a bottom corner, `text-muted`. Ask Dana for the
  handle if it is not in `docs/brand.md`; do not guess it.
- Type no smaller than 32 px. The palette, fonts, and light look come from
  `docs/brand.md`; do not invent a palette.
- Alt text for the cover at least (Hebrew, one or two plain sentences), in the
  visual plan for Dana to paste when she posts.

## Replacements

| Upstream | Here |
| --- | --- |
| Chrome headless print of an HTML file | The news-carousel renderer (`apps/news-carousel`), or the editor for reel frames. |
| `/ig-caption` Job B | Not installed. The caption follows `.claude/agents/content-writer.md`: hook in the first line, one ask. |
| `/ig-human` | `.claude/skills/ig-human/` with its own `STUDIO-ADAPTATION.md`. |
| "Nothing is uploaded" | Same. Dana posts. |
| "If the idea is one claim, hand it to `/ig-reel`" | Say so in Open questions; keep the carousel Dana asked for. |

Upstream's claims about dwell time and reshows are its author's, not measured here;
nothing in this skill is evidence of how a post will perform.
