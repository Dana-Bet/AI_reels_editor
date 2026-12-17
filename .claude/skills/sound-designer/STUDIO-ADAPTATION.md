# Sound Designer: adaptation for AI Content Studio

`SKILL.md` in this folder is the unchanged Vidmoat brief. Its craft rules apply here.
Its commands belong to the Vidmoat editor and do not exist in this repository. Use the
replacements below. Paths are relative to the repository root.

## Command map

| Vidmoat command in SKILL.md | Use here instead |
| --- | --- |
| `audio_inspect` (integratedLufs, truePeakDbtp) | `ffmpeg -hide_banner -i <file> -af ebur128=peak=true -f null -` (read "I:" and "Peak:" from the summary). For SFX against a voice: `python apps/content-editor/.claude/skills/real-sfx/scripts/levels.py`. Library files: LUFS is already in `apps/content-editor/.claude/skills/editing-videos/library/catalog.json`. |
| `fetchStockMedia` (audio, music or sound_effect) | Bundled CC0 library: `node apps/content-editor/.claude/skills/editing-videos/library/search.mjs <term> [--category <c>] [--voice <voice_lufs>]`. Dana's own libraries, when configured: the editor's `real-sfx` skill. A search that finds nothing is reported as a gap, never hidden. |
| `musicBed` / `autoDuck` | A sibling `<audio>` track in the HyperFrames composition with `data-volume` (see the editor's `hyperframes` skill), or an ffmpeg `sidechaincompress` duck (`apps/content-editor/.claude/skills/editing-videos/references/tools.md`). Keep the duck at 6-12 dB with 0.25-0.7 s release. |
| `duckTo` absolute gain | Compute it: `gain = 10 ^ ((voice_lufs - under_voice - sound_lufs) / 20)`, capped at 1 (`apps/content-editor/.claude/skills/editing-videos/references/audio-and-sfx.md`). |
| `setAudio normalize` / export normaliser | ffmpeg `loudnorm` (two passes: measure, then apply with `I=-14:TP=-1.5:LRA=11` unless another target applies) on the final mix, by the content editor. |
| `setAudio denoise` / `noiseReduction` / `hum` | ffmpeg `highpass=f=80` for rumble, `afftdn` for hiss, `bandreject` at 50 Hz for mains hum (Israel mains is 50 Hz). Ghost-editor's `voice_enhance.py` when its setup is installed. |
| `detachAudio` + room tone from a pause | ffmpeg `atrim` of the cleanest measured pause in the same recording (find it with `silencedetect`). |
| `generateMedia` kind `music` (Lyria) | Not available. Original music: ElevenLabs Music (`.claude/skills/music/`) only with Dana's approval and a configured key. Otherwise a bundled CC0 track. |
| `agentWorkspace review mode audio` | The editor's verification step: `ffmpeg -af astats` (peaks, clipping), `silencedetect` (unintended silence), `real-sfx` `critique.py` for SFX timing. Claude cannot hear: "speech legible at 30% volume" is a listening check Dana does on the draft. Say so; never report it as passed. |
| `specialist_consult` | Not available. The Sound Curator writes `work/<id>/sound.md` instead. |

## Targets for this studio

- Instagram publishes no loudness target. Use -14 LUFS integrated, -1.5 dBTP true peak as
  the working target for Reels (the brief's default, close to the editor's -14 / -1), and
  say it is an assumption.
- Voice first. Music 18-25 dB under the voice; the editor playbook's measured house value
  is about 11 dB for an energetic bed. Pick per piece and say which.
- Sound effects 12-24 dB under the voice; subtle everyday sounds (Dana's preference) sit
  near the quiet end, around 18-20 dB under.

## What this adaptation removes

- "A production has a sound layer BY DEFAULT": in this studio the editor default is no
  music unless asked, and static carousels have no audio. The Sound Curator proposes a
  layer; the brief decides.
- Credits for Lyria: replaced by the ElevenLabs approval rule above.
