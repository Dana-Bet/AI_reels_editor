# Cinematic scenes with Higgsfield

Short generated scenes cut between Dana's own explanation clips in a reel (the
style she wants from her reference accounts). Generation uses Dana's Higgsfield
**Plus subscription** credits through Higgsfield's official tools. No API key is
stored anywhere: both routes sign in to her Higgsfield account with OAuth.

## Two official routes (checked 2026-12-17)

| Where the work runs | Route | Setup (Dana, once) |
| --- | --- | --- |
| Claude on the web, Claude app, cloud project threads | Higgsfield MCP connector `https://mcp.higgsfield.ai/mcp` | claude.ai, Settings, Connectors, Add custom connector, paste the URL, sign in to Higgsfield. |
| Claude Code on Dana's computer (manager, `content-editor`, the editor inbox) | Higgsfield CLI `@higgsfield/cli` + skill `.claude/skills/higgsfield-generate/` | `npm install -g @higgsfield/cli`, then `higgsfield auth login` (browser sign-in), then `higgsfield workspace list` and `higgsfield workspace set <id>` if asked. |

The Higgsfield **API** (`open.higgsfield.ai`, API keys) is a separate prepaid
dollar balance and does not use plan credits, so it is not used here.
Cloud containers cannot reach Higgsfield hosts directly; in the cloud use the
connector.

## Procedure

1. **Plan (creative-director).** In `visual-plan.md`, mark the beats where a
   cinematic scene replaces or bridges footage: between explanation clips, on a
   metaphor, or as the hook. Write `work/<content-id>/scenes.json`:

   ```json
   {
     "model": "seedance_2_5",
     "aspect_ratio": "9:16",
     "resolution": "1080p",
     "scenes": [
       {
         "id": "hook-city",
         "after_beat": "Before the first explanation clip",
         "duration": 5,
         "prompt": "Slow dolly-in through a rain-soaked neon city at night, shallow depth of field, anamorphic flare, no text",
         "start_image": "work/<content-id>/captures/optional-first-frame.png"
       }
     ]
   }
   ```

   Rules: 3 to 6 seconds per scene, vertical, no on-screen text or logos in the
   prompt (the editor adds Hebrew text), no real people's likeness except
   Dana's own with her approval, match the reel's palette in the prompt.
   `seedance_2_5` is Higgsfield's default video model; use another model only
   when Dana names it (for example `cinematic_studio_video_4_0`, Kling, Veo).
2. **Estimate.** `node scripts/higgsfield-scenes.mjs <content-id> cost` (local) or
   the connector's cost tool. Show Dana the scene list and credits.
3. **Approve.** Only after Dana approves that list and cost, the manager sets
   `"approvals": { "higgsfield_scenes": true }` in the handoff.
4. **Generate (content-editor).**
   `node scripts/higgsfield-scenes.mjs <content-id> generate` saves
   `work/<content-id>/scenes/<scene-id>.mp4` and `manifest.json` (prompt, model,
   job). Through the connector, download each result to the same paths.
   Higgsfield also keeps every result in Dana's Assets library.
5. **Cut in.** Copy the scenes into the editor project's `assets/` and place them
   as B-roll between explanation clips per the editor's `short-form-edit` and
   `hyperframes` skills: muted video, Dana's voice or music carries the audio,
   cut on a sentence boundary, check the joins in the draft render.

Never regenerate a scene that already exists without asking; each run spends
credits.
