# Personal AI Reel Editing Agent: research and recommendation

Date: 2026-12-15 · Status: **recommendation, awaiting approval. Nothing is installed or implemented.**

## 0. The job, and how I checked

**What the agent must do:** turn raw phone footage of lifestyle content into finished 1080×1920 Instagram Reels, and
learn the user's taste as it goes. The footage covers work, motherhood, outfits and yoga/gym, usually with **no
speech**. Each reel is **music-led**, and transitions are done in camera. It needs an optional **Hebrew voice-over
with Hebrew (RTL) captions**, and it must run on **Windows 11**. The budget is 10 days × 2 h = **20 hours**.

**This machine, checked today:**
- Intel Iris Xe graphics (**no NVIDIA GPU**) and 16 GB RAM.
- Node 26, Python 3.12, Git and WSL.
- FFmpeg 9.1 full build, with `libass`, `libfribidi` and `libharfbuzz`. That means FFmpeg can already draw Hebrew
  right to left in burned-in captions.

**How each project was checked:**
- Every repository was confirmed through the GitHub API: it exists, plus its stars, last push and licence.
- Each was shallow-cloned and its code read: file trees, line counts, tests, the CI operating systems, the scripts
  behind the advertised features, and searches for Windows-only blockers and Hebrew/RTL handling.
- **Nothing was run.** Claims marked *(README)* come only from the project's own documentation. Claims marked
  *(code)* were confirmed in the source.

---

## 1. The five requested repositories

### 1.1 F0rger123/claude-video-editing-god-mode
MIT plus third-party licences · 25★ · pushed 2026-12-14 · ~1,950 files

**What it is:**
- 34 skills, mirrored for Codex.
- 406 motion-graphics "cards". HyperFrames (HTML+GSAP rendered by Chrome) plus FFmpeg.
- Built on Nate Herk's *Herk Edit Kit* (3.6k★) and HeyGen's *HyperFrames* (106k★, Apache-2.0).

**Verified:**
- **Windows works natively.** The inbox runner calls `claude.cmd` and ships a `.vbs` Windows Task Scheduler
  launcher (code), so the author develops on Windows. CI runs only `npm test` on Ubuntu.
- **Taste learning, the strongest of the five.**
  - `scripts/drive-inbox.mjs` (604 lines) watches an inbox folder and runs `claude -p` with a brand profile.
  - It returns 1–6 options and stores Yes/Maybe/No ratings in `ratings.json`.
  - Brand folders hold a locked caption spec and inspiration notes. `CLAUDE.local.md` holds house rules.
- **Reference reels.** `trend-style-copy/scripts/measure.mjs` (71 lines) measures cuts per 10 s, shot lengths and
  first cut with FFmpeg scene detection, and the skill writes a "style card". `video-structure-analyzer` (MIT; the
  documentation is in Chinese) breaks a viral video into a shot list.
- **Music beats.** `real-sfx/scripts/beats.py` (493 lines, no extra dependencies) finds tempo, beats and downbeats,
  checks them against the kicks, and suggests how far to shift the music so cuts land on beats (code).
- ⚠ **`validate-beat-sync.mjs` is NOT music sync.** It checks that motion graphics line up with words in the
  transcript (code). **There is no "assemble a montage cut on the music beat" step.**
- **Sound effects:** 113 CC0 effects and 15 CC0 music beds, each source reviewed in `LICENSES.md`. `real-sfx` adds
  tools to index your own licensed packs, find moments, mix, and check levels.
- **Storytelling and retention:** `short-form-retention`, `video-storytelling`, `editing-videos` (a judgement skill
  with sourced numbers), and `docs/EDITING-PLAYBOOK.md`.
- **Transcription:** local whisper.cpp through HyperFrames. The default is `medium.en`; `--language he --model
  large-v3` handles Hebrew (code). Captions are HTML drawn by Chrome, so Hebrew RTL is straightforward but
  **untested; nothing in the repo mentions Hebrew**.

**Weaknesses:**
- It is **built for talking heads**. Silence and mistake cutting, word-timed captions and B-roll over speech are the
  core. Silent lifestyle footage is covered only by the `pov-montage` recipe in `ghost-editor`.
- It is large and uneven: ten community skills of varying quality, plus real-estate, contractor and tier-list
  skills you don't need.
- The AIS brand assets in the repo may not be reused (LICENSE). GSAP has its own licence (free).
- ~25★, so a small user base.

### 1.2 Onemorelight20/claude-code-video-editor
MIT · 0★ · one publish on 2026-11-08 · ~9k lines (Python + JS)

**What it is:** a local editor for vertical cooking and "process" videos, the closest of the five to *silent,
action-based footage*. Claude edits `edl.json`, FFmpeg renders it, and a browser UI collects notes.

**Verified (code):**
- Footage analysis: `analyze.py` measures sharpness, shake, motion and brightness ten times a second; `actions.py`
  finds motion still points so a cut never lands mid-action; `camera.py` finds camera bumps and drift.
- A shot board with alternative takes.
- Notes pinned to shots, with `instructions.py` returning them to Claude.
- Frame-exact render with a per-shot cache, LUT looks, automatic light matching, speed ramps, and a 4K master.

**Not there:**
- No reference reel analysis (an empty `reference/` folder).
- No music beat sync.
- No sound effects.
- No lasting taste memory; the notes apply to one edit.

**Windows:** not supported. The render lock uses `fcntl`, proxies use macOS VideoToolbox, and `start.sh` uses
`open`. All three are small patches.

**Maturity:** no tests, no stars, written in one go. Coherent, but unproven.

### 1.3 agamm/video-agent
MIT · 18★ · last push 2026-07-29 · `video_agent.py` (2,100 lines) and 375 lines of tests

**Verified (code):**
- 21 frame-accurate FFmpeg commands.
- An EDL that records a *reason* for every cut.
- `edl --report`, which warns about uniform shot lengths and missing J/L split edits. That is the best pacing critic
  among the five.
- `beats`, a music bed with ducking, `xfade` transitions, reframing to 9:16, and frame grids for Claude to look at.
- 12 skills (`cutting-rhythm` and `editor` are the useful ones).
- An optional paid Grok (xAI) generative edit.

**Windows:** ✗ as shipped. `mlx-whisper` is a **required** dependency, and it runs only on Apple Silicon. Swapping
in faster-whisper is easy.

**Hebrew:** captions are drawn with PIL and have no bidi handling, so Hebrew would come out reversed.

**Stale:** no commits for 4½ months.

### 1.4 haidrrrry/claude-remotion-skill
MIT · 1,833★ · pushed 2026-12-08

**What it is:** **only a motion-graphics skill.** It is a `SKILL.md` with 10 motion rules, two reference files and
a theme file, plus example Remotion projects. It is not an editor: it has no footage analysis, shot selection or
music sync.

**What it's good for:** encoding motion-design craft, and its render → inspect frames → fix loop.

**Overlap:** Remotion's official skills (`remotion-dev/skills`, 9.4k★) cover the same ground.

**Cost:** Remotion is free for individuals and companies of up to 3 people.

### 1.5 BryceOB13/cutscene
MIT · 5★ · pushed 2026-12-04 · ~83k lines of Python · 100 test files · CI on macOS and Linux

**What it is:** **the best engineering of the five.** It is an MCP server plus CLI:
- validates an `edl/1` JSON schema and returns every error at once;
- renders with FFmpeg and writes a per-frame provenance file;
- runs 30 delivery checks (loudness, true peak, caption sync and more);
- `beat_grid`;
- speed ramps scaled so cuts land on the beat;
- `reference_analyze` and `style_match` (the `reference/` folder has shot, OCR and rules code);
- context packs holding the house style;
- exports to OTIO, FCPXML, SRT/VTT, Remotion and CapCut.

**Windows:** ✗ native, and **not a small patch**. `safefs.py` opens every folder with `dir_fd`, `O_DIRECTORY` and
`O_NOFOLLOW`, which Python on Windows does not support. It would run under **WSL2** with the footage reached
through `/mnt/c`.

**Limits:**
- "Does not judge taste" (README).
- No Hebrew/RTL handling found.
- No sound-effect library.
- Version 0.1.0.dev0 and not on PyPI.

---

## 2. Alternatives found

| Project | Verified facts | Fit |
|---|---|---|
| **browser-use/video-use** | MIT · 32.4k★ · pushed 2026-10-08 | The most popular agent editor, but its core needs an **ElevenLabs API key**, so your audio goes to the cloud. Cuts are driven by the transcript. Good for talking heads, not for silent lifestyle footage. **Rejected as the base** (privacy and fit). |
| **heygen-com/hyperframes** | Apache-2.0 · 106k★ · active | The render engine under god-mode. Mature, and we get it through god-mode anyway. |
| **nateherkai/herk-edit-kit** | 3.6k★ · licence not asserted on GitHub | The upstream of god-mode. Better known, but god-mode adds the inbox, ratings and SFX on top. |
| **Melvynx/video-agent-skills** | MIT · 312★ · pushed 2026-12-13 | Supports Windows (README). Has a `/steal` style copier and a `/broll` library. But it forces one look (split screen on a paper background) and is talking-head only. Also advertises a paid upgrade. |
| **Viprasol-Tech/claude-video-editing-skills** | MIT · 62★ | 95 skills. Supports Devanagari captions, which suggests its caption code might handle RTL. Not reviewed in depth. |
| **zhuyansen/awesome-claude-video-skills** | 3.9k★ | A curated list of 180 repos with security grades. Useful for finding more later. |
| **remotion-dev/skills** | 9.4k★ · official | The best motion-graphics skill if Remotion is used. |
| **SYSTRAN/faster-whisper** with **ivrit-ai/whisper-large-v3-turbo-ct2** | MIT · 27.5k★ | ivrit.ai's Hebrew fine-tune, in the CTranslate2 format faster-whisper loads. Clearly the best local Hebrew transcription, and it runs on CPU with int8. |
| **CPJKU/beat_this** | MIT (code and weights) · 525★ | State-of-the-art beat and downbeat tracking. Check that the madmom dependency (its models are CC-BY-NC) is not required for our use. god-mode's `beats.py` may be enough. |
| **Breakthrough/PySceneDetect** | BSD-3 · 5.8k★ · active | Mature shot-boundary detection, useful for long raw clips. |
| **hkchengrex/MMAudio** | code MIT · **weights CC BY-NC 4.0** (Hugging Face model card) | Generates synced Foley from video. **Non-commercial only, and it needs an NVIDIA GPU.** Not viable here. |
| **Tencent-Hunyuan/HunyuanVideo-Foley** | custom licence · GPU | Not viable on this machine. |

---

## 3. Scores (0 = none · 1 = weak or needs work · 2 = good · 3 = strong)

| Criterion | god-mode | cc-video-editor | video-agent | remotion-skill | cutscene |
|---|:-:|:-:|:-:|:-:|:-:|
| Quality and maturity | 2 | 1 | 2 | 1 | **3** |
| Windows | **3** | 1 (small patches) | 1 (swap the Whisper package) | 3 | 0 (WSL2 only) |
| Raw footage analysis | 2 | **3** | 2 | 0 | 2 |
| Automatic shot selection | 1–2 | **2** | 2 | 0 | 1 |
| Reference reel analysis | **3** | 0 | 0 | 0 | **3** |
| Personal style learning | **3** | 1 | 0 | 0 | 2 |
| Storytelling and pacing | **3** | 2 | **3** | 1 | 1 |
| Music and beat sync | 2 (detection, no beat-cut assembly) | 0 | 2 | 1 | **3** |
| Natural sound effects | **3** | 0 | 0 | 1 | 1 |
| Voice-over and Hebrew captions | 2 (works in principle, untested) | 1 | 1 | 1 | 0–1 |
| Rendering | **3** | **3** | 2 | 2 | **3** |
| Dependencies, licences, cost | 2 | **3** | 2 | **3** | **3** |
| **Total (of 36)** | **~30** | 17 | 17 | 13 | 22 (but cannot run natively) |

**Running cost for all of them:** $0 in software. The only cost is your Claude plan's usage. cutscene measured
$1.25–$2.21 per short reel at API list prices.

---

## 4. Recommendation

### Base project: **F0rger123/claude-video-editing-god-mode**, trimmed to what a lifestyle reel needs
It is the only project that runs natively on Windows *and* covers the whole loop out of the box:
- measuring reference reels;
- learning taste from ratings, a brand profile and house rules;
- storytelling and retention craft;
- a CC0 sound-effects library;
- local transcription;
- a renderer whose HTML captions can show Hebrew right to left.

Keep these skills:
- `video-editing-god-mode` (the router)
- `ghost-editor` (the `pov-montage` recipe and its assemble/caption tools)
- `trend-style-copy`
- `video-structure-analyzer`
- `short-form-retention`
- `video-storytelling`
- `editing-videos`
- `real-sfx`
- `hyperframes`, `hyperframes-cli` and `gsap`
- `lower-thirds` (optional)

Drop the real-estate, contractor, tier-list, ranked-list, website, YouTube, collage and `lemo-opuscar` skills, and
remove the AIS brand assets.

### Parts to reuse from the other projects (all MIT)
| From | Take | Why |
|---|---|---|
| **claude-code-video-editor** | `analyze.py`, `actions.py`, `camera.py` (about 200 lines); later, optionally, the notes and shot-board UI | Choosing shots in *silent* footage by sharpness, shake and motion, and cutting on completed movements. god-mode lacks this. Needs small Windows patches. |
| **video-agent** | The `edl --report` rhythm critic, plus the `cutting-rhythm` and `editor` skill text | A pacing check before rendering: uniform shot lengths, missing J/L cuts. |
| **cutscene** | Ideas only (its EDL validator, delivery checks, and the beat-cut speed-ramp maths), not the code | Worth copying as designs. Running it would mean WSL2, a second toolchain. |
| **claude-remotion-skill** | Nothing for now | HyperFrames already covers motion graphics. Revisit only if Remotion is added. |
| External | `faster-whisper` with `ivrit-ai/whisper-large-v3-turbo-ct2`; `PySceneDetect` | Hebrew transcription quality; scene cuts in long clips. |

### Small pieces to build (no existing project does them)
1. **A beat-synced montage assembler.** Take selected shots and a song's beat grid (from `beats.py` or
   `beat_this`), snap each shot to whole beats, put the drop on the reveal, and write the ghost-editor EDL. About
   4 h. This is the one real gap.
2. **Hebrew RTL captions.** `dir="rtl"`, Heebo, and an ivrit-ai transcript feeding the ghost-editor caption
   template. About 2 h, plus testing.
3. **Your profile.** A brand folder with your palette, fonts, the in-camera-transition rule and the no-subtitles
   default, seeded with 3–7 reference reels.

### Not recommended
- **video-use:** cloud transcription and a talking-head focus.
- **MMAudio and Hunyuan-Foley:** non-commercial weights and no GPU here.
- **cutscene as the base:** it can't run natively on Windows.
- **Any project as-is for Hebrew:** none has been shown to work with Hebrew.

### Risks to accept
- god-mode has few users, and its quality varies from skill to skill.
- HyperFrames renders through Chrome, which is slower than plain FFmpeg on an Iris Xe laptop.
- Whisper large-v3 on CPU is slow; the turbo int8 model keeps a 1-minute voice-over to about a minute.
- Without a GPU, "natural SFX" means choosing from licensed libraries, not generating sounds.

---

## 5. Ten-day plan (2 h a day)
| Day | Work |
|---|---|
| 1 | Clone god-mode, `npm run setup` and `npm run demo` on Windows. Confirm it runs. Trim the skills, remove the AIS assets. |
| 2 | Brand profile, `CLAUDE.local.md` with your rules, and 3–7 reference reels measured with `trend-style-copy`. |
| 3 | Port `analyze.py`, `actions.py` and `camera.py` (with Windows patches) and add PySceneDetect. Footage report for one shoot. |
| 4–5 | Beat-synced montage assembler, and the first full lifestyle reel through `pov-montage`. |
| 6 | Hebrew: faster-whisper with ivrit-ai, an RTL caption template, a voice-over with music ducking. |
| 7 | Sound effects: CC0 library and `real-sfx` placement for in-camera transitions. Loudness at -14 LUFS. |
| 8 | Add the `edl --report` pacing check, plus an inspect-frames quality pass before every preview. |
| 9 | Taste loop: inbox, 1–3 options, Yes/Maybe/No ratings feeding the brand profile. |
| 10 | End-to-end run on fresh footage, fixes, and a one-page how-to. |

---

## Sources
Repositories (read through the GitHub API and their code):
- [F0rger123/claude-video-editing-god-mode](https://github.com/F0rger123/claude-video-editing-god-mode)
- [Onemorelight20/claude-code-video-editor](https://github.com/Onemorelight20/claude-code-video-editor)
- [agamm/video-agent](https://github.com/agamm/video-agent)
- [haidrrrry/claude-remotion-skill](https://github.com/haidrrrry/claude-remotion-skill)
- [BryceOB13/cutscene](https://github.com/BryceOB13/cutscene)

Alternatives:
- [browser-use/video-use](https://github.com/browser-use/video-use)
- [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)
- [nateherkai/herk-edit-kit](https://github.com/nateherkai/herk-edit-kit)
- [Melvynx/video-agent-skills](https://github.com/melvynx/video-agent-skills)
- [Viprasol-Tech/claude-video-editing-skills](https://github.com/Viprasol-Tech/claude-video-editing-skills)
- [zhuyansen/awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills)
- [remotion-dev/skills](https://github.com/remotion-dev/skills)
- [SYSTRAN/faster-whisper](https://github.com/SYSTRAN/faster-whisper)
- [ivrit-ai/whisper-large-v3-turbo-ct2](https://huggingface.co/ivrit-ai/whisper-large-v3-turbo-ct2)
- [CPJKU/beat_this](https://pypi.org/project/beat-this/)
- [Breakthrough/PySceneDetect](https://github.com/Breakthrough/PySceneDetect)
- [hkchengrex/MMAudio](https://github.com/hkchengrex/MMAudio) and its [weights licence](https://huggingface.co/hkchengrex/MMAudio)
- [video-use review on dev.to](https://dev.to/andrew-ooo/video-use-review-browser-use-teams-ai-video-editor-58nl)
