# Studio toolchain

The tools the studio relies on, how each is installed, and what was verified.
Verified 2026-12-25 in the cloud container (Linux). Windows steps are listed for
Dana's own machine but were not run from here.

| Tool | Used for | Cloud (verified) | Windows (not run here) |
| --- | --- | --- | --- |
| FFmpeg 7+ | Cuts (`cut-silences`, `cut-mistakes` use `-/filter_complex`), encoding, frame checks | ffmpeg 9.0.2 from the `imageio-ffmpeg` PyPI wheel, linked as `/usr/local/bin/ffmpeg`; system ffprobe 6.1 stays | `winget install Gyan.FFmpeg`, then check `ffmpeg -version` shows 7 or newer |
| Whisper (whisper.cpp) | Local word-level transcripts (`npm run transcribe:local`) | `whisper-cli` built from whisper.cpp v1.9.6; models in `~/.cache/hyperframes/whisper/models` (`small` multilingual, `base.en`) | Windows build of whisper.cpp from its GitHub releases; set `HYPERFRAMES_WHISPER_PATH` in `apps/content-editor/.env` if `whisper-cli` is not on PATH |
| HyperFrames | Compositions, lint, render | `hyperframes` 0.7.109 from `apps/content-editor/package-lock.json` (`npm --prefix apps/content-editor ci`) | same command |
| yt-dlp | Fetch a reference reel for `trend-style-copy` / `video-structure-analyzer` | yt-dlp 2026.12.12 from PyPI, linked as `/usr/local/bin/yt-dlp` | `winget install yt-dlp.yt-dlp` |
| Python 3 | Editor helpers (`ghost-editor`, `real-sfx`, `matte-rvm.py`) | Python 3.13 (system); tools venv at `/opt/studio-tools` | `winget install Python.Python.3.13` |
| Chrome | HyperFrames and carousel rendering | Google Chrome for Testing (preinstalled) | Google Chrome; carousel app needs `CHROME_PATH` on Windows |
| Buffer MCP | Drafts, scheduling and analytics for posts | Not connected: needs Dana's Buffer sign-in (OAuth) | same |

Cloud setup is saved as the setup script of the personal cloud environment
"ai-content-studio" (copy in `scripts/setup-cloud-tools.sh`). Select that
environment for new threads to get the tools preinstalled.

## Verification (2026-12-25)

- `npm --prefix apps/content-editor run test:media` now passes with ffmpeg 9:
  silence cut 3.96 s and mistake cut 3.67 s, audio and video in sync. It failed
  with ffmpeg 6.1 before.
- HyperFrames re-render of the demo title card with ffmpeg 9: valid, visually the
  same (PSNR 45.9 dB against the ffmpeg 6.1 render; the encoder differs).
- `npm --prefix apps/content-editor run transcribe:local -- <wav> --model base.en`:
  English test clip transcribed with word timestamps in 2.2 s.
- Hebrew (`--model small --language he`) runs, but a synthetic espeak voice came
  back garbled, so Hebrew accuracy is unverified. For real Hebrew recordings use
  `--model medium` or `large-v3` (multilingual; larger downloads) and check the
  transcript before cutting.
- yt-dlp: installed (`yt-dlp --version`); no download was run. Use it only for
  reference analysis of public posts, never to republish someone else's video.

## Buffer MCP

Official remote server: `https://mcp.buffer.com/mcp`, OAuth sign-in, no API key.
Tools include channels, posts (create, schedule, publish, drafts), ideas, media
upload, and post metrics. Instagram posts need an image or video and a post type.

- Claude Code in this repository: `.mcp.json` declares the server. On first use
  Claude Code asks to approve the project server; then run `/mcp`, pick `buffer`,
  and sign in to Buffer.
- Claude apps (claude.ai, and this project's threads): add the Buffer connector
  from the connector directory and sign in.

Rule for every role: creating a Buffer draft or idea is fine once Dana asks for it;
scheduling or publishing a post needs Dana's explicit approval for that post.

## UI UX Pro Max skill

Design guidance for anything that looks like an interface: demo dashboards in reels,
app mockups, web pages, slides with UI. Vendored at `.claude/skills/ui-ux-pro-max/`
(MIT, v2.15.0, upstream github.com/nextlevelbuilder/ui-ux-pro-max-skill). It is a
local CSV database plus a Python 3 search script (standard library only, no network,
no API keys). Claude Code loads it automatically in this repository.

```bash
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "minimal analytics dashboard" --design-system --direction rtl
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "Hebrew" --domain google-fonts
```

Only the core skill was taken. The upstream plugin also ships `design` (logo and
icon generation through paid image APIs), `brand`, `design-system`, `slides`,
`banner-design` and `ui-styling`; they were left out. On a personal machine the full
plugin installs with `/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill`
then `/plugin install ui-ux-pro-max@ui-ux-pro-max-skill`. Brand colors and fonts in
`docs/brand.md` always override the palettes it suggests.
