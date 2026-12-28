# Dana (AI בגובה עיניים) reel subtitles (LOCKED, approved by Dana on 2026-12-19)

Use this subtitle style for every reel of Dana's unless her note for a clip says otherwise.
Reference she chose: instagram.com/reel/DfPtrMhsKQZ (style only, nothing copied).
Rejected first: cream card with dark text ("really doesn't look good").

- White text, no box, no pill, no outline. Soft dark shadow only (see captions.css).
- Two sizes stacked per caption, Hebrew, right-to-left:
  - small line: the connecting words, Heebo 400, 84px;
  - key line: the word(s) that carry the point, Heebo 900 (black), 128px. Not every caption needs one.
- Words appear as they are spoken: the small line first, the key line on its own word. Hard on, no slide.
- Placement: centered, around y 1300-1700 of 1920 (chest height on Dana's to-camera shots, below busy
  motion graphics). Keep it inside the Instagram safe area and off her face.
- Over a busy white background (headline collages), add a soft dark ellipse behind the caption (.cap-scrim),
  never a card.
- Template that renders one caption PNG with a transparent background: captions-template.html
  (font: Heebo variable, Hebrew subset, OFL, from Google Fonts).
- First used: reel 1 "AI overload" (reel-9x16-r6-subtitles) and the race sequence preview.
