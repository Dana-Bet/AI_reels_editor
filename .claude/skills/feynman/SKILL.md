---
name: feynman
description: Explain a tool or AI term so a busy non-technical person understands it, using the Feynman technique (explain simply, find the gaps, fill them from sources, refine). Use before writing any tutorial, "what is X?" slide, or explanation for the AI at Eye Level audience.
---

# Feynman: explain it so anyone gets it

Written for AI Content Studio. The method is Richard Feynman's learning
technique; the wording here is the studio's own.

Audience: see `docs/brand.md`. Picture one smart, busy person with no
technical background who has 30 seconds.

## Steps

1. **Explain it simply.** In 2-4 short sentences, say what the thing *does for
   the person*, then what it is called. Everyday words only. No term the reader
   would need to look up.
2. **One everyday analogy.** Take it from ordinary life (a kitchen, a to-do
   list, a phone contact, a shared folder). One analogy, not three. Say where it
   stops fitting if that could mislead.
3. **Find the gaps.** Reread steps 1-2 and list every spot that is vague,
   hand-wavy, or leans on jargon, and every claim you are not sure of
   (plans, limits, regions, what happens to the user's data).
4. **Fill the gaps from sources, not from memory.** Check each gap in the
   official documentation and record it in `evidence.md`. If a gap cannot be
   filled, say so plainly in the text; never smooth it over.
5. **Refine.** Rewrite steps 1-2 with the gaps filled, shorter than before.
6. **30-second test.** Write the one or two sentences you would say if someone
   asked "what is it and why should I care?". This becomes the first content
   slide ("מה זה X?") or the reel's opening line.

## Output block (add to the tutorial or brief)

```
## Plain explanation
- Simple: <refined 2-4 sentences>
- Analogy: <one analogy> (stops fitting when: <...>)
- 30 seconds: <1-2 sentences>
- Jargon kept and defined: <term = plain meaning>, ...
- Open gaps: <none | list>
```

Write this block in English in working files. The content writer turns it into
Hebrew following `docs/brand.md`.
