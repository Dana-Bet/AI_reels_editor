Copied from github.com/elevenlabs/skills, path sound-effects/ (commit
0b96c4747da23706eb3dcd1a305f3424417d3c10), 2026-12-17. Unchanged. MIT License
(`LICENSE`), Copyright (c) 2024 ElevenLabs.

Studio note: this skill makes paid ElevenLabs API calls. In AI Content Studio it is used
only by `sound-curator`, only when the task asks for generated audio, Dana approved that
generation in `handoff.json` `approvals`, and `ELEVENLABS_API_KEY` is configured on the
machine that runs it. The ElevenLabs connector in the claude.ai directory manages voice
agents and does not provide this skill's endpoints. Skip the skill's "onboard init" step
unless Dana asks for it: it signs in and stores a key.
