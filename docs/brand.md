# Brand: AI at Eye Level

Shared by every role. Technical text is English; anything the public sees is Hebrew.

## Audience

Hebrew-speaking working women, women in tech, and mothers who want practical
help with AI. They are busy, capable, and not necessarily technical. They want
to know what a tool does for them before what it is called.

## Voice (Hebrew public content)

- Clear, warm, specific, and understandable. Talk to one person.
- Practical relevance first, terminology second. Introduce an English product or
  technical term once, after explaining what it does.
- Concrete over hype: a real example, a real step, a real limitation.
- Calls to action ask for something small and honest (save, try one step,
  comment with a question). No false urgency.
- Address everyone, women and men: avoid feminine-only verbs and use the
  infinitive instead (לכתוב, לבחור, לבקש). (Rule from the AI NEWS LETTER REELS project.)
- English product and technical words stay in English letters (Widget, not
  ווידג'ט), isolated so punctuation stays in place.
- Very simple language. In a carousel, the first content slide explains the basic
  term (for example "מה זה Widget?").
- Tutorials use real screenshots of the actual use (Dana's own) and end with a
  result slide. Never invent or mock up screenshots.
- First-person experience ("ניסיתי") only when Dana supplied it for that piece.

## Visual defaults

These are configurable defaults. An explicit brand profile wins: if
`apps/content-editor/raw-media/styles/<brand-slug>/` (local, Git-ignored) has a
locked `captions.md` or `captions.css`, follow it and do not overwrite it.

| Token | Default | Use |
| --- | --- | --- |
| `background` | `#F7F1E8` (cream) | Slides, cards, title backgrounds |
| `surface` | `#FFFBF5` | Panels on the background |
| `text` | `#1F1A17` (near-black, 15.3:1 on cream) | Body and caption text |
| `text-muted` | `#5C524B` (6.8:1) | Secondary lines |
| `accent` | `#D8A7A0` (blush, 1.9:1: decoration only) | Underlines, dividers, shapes; never text |
| `accent-strong` | `#9E5A52` (4.6:1) | Accent-colored text, such as a key word |

- Hebrew is right-to-left: set `lang="he"` on `<html>` and `dir="rtl"` on each text
  container. Never put `dir="rtl"` on `<html>`: HyperFrames lint reports it renders a
  blank video (`html_dir_attribute_breaks_render`). Then
  right-align by default, and keep Latin product names in their own `<bdi>` or
  span so punctuation stays in place.
- Typeface: one Hebrew-capable sans for body and captions. Fonts must be local
  files with a license that allows video use (see the editor's `raw-media/fonts/`
  convention). Font availability on the render machine is not yet verified.
- Accent is restrained: at most one accent element per frame or slide.
- Captions never cover the mouth and stay inside platform safe areas (editor rule).

### Carousel and reel look: light and soft (Dana, 2026-12-17)

Dana replaced the earlier dark carousel look (darkened collage cover, blurred dark
photo, coral highlight) with a light, soft one. It applies to carousels **and** to
on-screen text in reels. `apps/news-carousel/src/render.js` still draws the old dark
look until it is updated; until then the creative director specifies the light
template below and the renderer change is an open task.

**Photo direction** (from Dana's Pinterest references; references only, never
republish them): soft, light, neutral and cozy. Whites, creams and greys; bedding,
knitwear, coffee, notebooks and planners, laptops, headphones; top-down flat-lays
and hands in frame; feminine, aesthetic computer desk setups. Photos stay light:
never darken or heavily blur them (the cover's bottom fade is the one exception). Sources: Dana's own photos, or free-licensed
stock (Unsplash, Pexels) recorded in `photos/CREDITS.md`, or Higgsfield stills after
Dana approves the credits.

**Carousel template** (1080x1350, 6 to 8 slides). Dana chose this on 2026-12-17
after seeing four light-look versions: follow the *style grammar* of @aluncreative's
carousels (reference post https://www.instagram.com/p/DgQ0LCtH4aL/). Take the
type mix and structure only; never copy her photos, frames, or text.

| Slide | Layout |
| --- | --- |
| Cover | Full-bleed photo, ideally Dana herself mid-action with a prop (laptop, coffee). Bottom 45% fades to black (about 75% opacity). Centered white title: one line in handwriting (Gveret Levin), one line in serif (Bellefair, oblique). Under it a tiny bold caps line with an arrow (for example "ככה עושים את זה עם GEMINI LIVE ←"). |
| "What is it?" (slide 2) | Warm off-white `#EFEDE9`. Handwritten headline, 100 px. Two short body lines in plain sans (Heebo 400, 50 px). A photo in a white card, radius 34 px, soft shadow. One handwritten note with a drawn arrow pointing at it. |
| Steps | Off-white. Step number in a condensed display face (Karantina 700, about 200 px: "צעד 1"), tiny bold caps instruction under it. Dana's real screenshot in a phone frame card. One or two handwritten notes with arrows. |
| Result | Dana's real result in a card, handwritten "התוצאה". |
| Limits | Off-white, handwritten headline, two short sans lines. |
| Closing / CTA | Full-bleed photo again with the bottom fade and white handwriting + serif, tiny caps CTA line. |

- Text color `#1F1A17` on off-white; white only over the dark fade.
- Fonts (OFL, through `@fontsource`): `gveret-levin` and `karantina` still need adding to
  `apps/news-carousel/package.json`; Bellefair and Heebo are bundled.
- Slide counter optional; no accent color boxes. The drawn arrows and handwriting are the accent.
- Photo treatment: warm, soft grade (slightly lower saturation, lifted shadows, fine grain), never darkened
  except the cover's bottom fade.
- Reels: on-screen lines use the same mix (handwriting + one serif word) over a short dark fade
  on footage; short captions in plain sans, dark on light areas.
- Earlier light-look prototypes (cream cards, wood glass) are kept in the project files
  `creative-director/light-look-example/v1` to `v4` for reference.
- Style reference for structure only: @lazyscaler (never content).

## Sound (Dana's preferences, 2026-12-17)

- Speech is always intelligible; sound supports the message and never competes with it.
- Prefer subtle everyday sounds (typing, page turns, zippers, doors closing) over
  whooshes, risers, and impacts. One effect per moment, each with a purpose.
- Static carousels: music is an optional recommendation. Reels get a timed sound plan
  only when explicitly requested. Audio files are generated only when the task asks.

## Factual standards

Do not invent, estimate, or imply:

- The user's personal experience, builds, tests, results, or time savings.
- Product capabilities, prices, plans, or availability.
- Instagram metrics, or any private data about reference accounts.
- Music availability, trend status, or licensing clearance.

Every factual claim that reaches public copy carries an evidence reference.

### Evidence records (`work/<content-id>/evidence.md`)

One entry per claim:

```
- id: E1
  claim: "<the claim, in English>"
  source: <primary URL, document title, and date accessed>
  source_type: primary | secondary
  status: verified | partially-verified | unverified | contradicted
  notes: <what was checked, what is still uncertain>
```

`verified` means the claim was checked against a primary source (official
announcement, documentation, pricing page, paper, or repository) on the date
recorded. Secondary coverage alone is at most `partially-verified`.

### Analysis records

Analytics separates three lists: **observations** (directly visible in supplied
data, with the data file and field), **hypotheses** (interpretations to test),
and **missing data** (what would be needed to decide).
