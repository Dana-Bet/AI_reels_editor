# Lessons from "Out of Nowhere", episode 7 (@adimoyall)

Studied 2026-12-19 at Dana's request ("I really loved the sound, the sound agent
needs to learn it"). Reel: instagram.com/reel/DdcImcSACvc (collab with shai.snir).
Lessons only, in our own words: never reuse its music, dialogue, captions, or
footage. Dana's rules in `docs/brand.md` and in each agent win over anything here.

## What it is
A 51-second, 16:9 episode of an AI-generated drama mini-series. One consistent
character across every shot. Three scenes: a therapy session (0-14 s), a
"getting ready / walking out" montage (14-28 s), and a phone call intercut with
a flashback of quitting in a meeting (28-47 s), then a short closing (47-51 s).
About 38 picture cuts in 48 s.

## How it was measured (and what was not)
- Instagram's CDN is blocked in the cloud container, so the reel was played in
  the built-in browser on Dana's computer. Picture: contact sheets every second
  and frame differences every 0.2 s. Sound: a Web Audio analyser on the player's
  output, 50 ms windows: overall level and five bands (30-120 Hz, 120-300 Hz,
  300 Hz-3 kHz, 3-8 kHz, 8-16 kHz), plus a beat estimate from bass onsets.
- Levels are dBFS of Instagram's playback stream, not LUFS. Voice and music are
  mixed together, so their separate levels are unknown.
- Claude cannot hear. Whether the music has vocals, its genre, and the exact
  feel of the phone voice are not known. Dana should listen and correct.

## Sound map (measured)

| Time | Picture | What the sound does |
| --- | --- | --- |
| 0-14 s | Therapy, wide then over-the-shoulder | Music with a steady pulse from the first frame, about 122 BPM (bass hits every ~0.49 s). Dialogue sits on top. |
| 14-27 s | Fast montage, shots ~0.4-1 s | Same track continues; the arrangement opens up (more bass and more top end, louder on average). The therapist's last line plays over the montage as a sound bridge. Most picture cuts land on, or within ~0.1-0.2 s of, a bass hit. |
| ~27 s | Montage ends, cut toward the office door | Music stops. Overall level drops about 15 dB, bass and high end almost vanish. |
| 28-47 s | Phone call on the street, intercut with the office flashback | Dialogue only, no music bed. Very little energy above 3 kHz (about 28 dB below the voice band), which fits a phone-style EQ or a dry close voice (unverified). |
| ~40 s | Just before the cut into the flashback's payoff | Near-silence for about half a second (the quietest moment of the reel). |
| 47-51 s | Closing beat | Music comes back with the same pulse and plays to the end. |

No separate effects were detected: no high-frequency spikes on cuts that would
point to whooshes or hits. The sound is built from music, voice, and silence.

## Lessons for our sound plans
1. **One track as the spine.** A single track with a clear pulse carries the
   setup and the montage. The montage is where the music is allowed to lead;
   dialogue becomes a voice laid over it.
2. **Sound bridge.** A line that starts on one scene keeps playing over the
   next shots. Use it to move from Dana on camera to B-roll without cutting back
   to her face.
3. **Cut the picture on the beat.** In music-led stretches, place B-roll cuts on
   the track's hits (or within one frame or two). Put that in requests to
   `creative-director` as beat times, not as "fast".
4. **Stopping the music is a cut.** The story turns (the decision, the
   confession) when the music stops dead, not when it gets louder. Plan the stop
   on a named line or visual.
5. **Half a second of near-silence before the payoff.** One per piece.
6. **Bring the music back for the ending.** Same track and tempo, so the end
   feels like a closing and loops cleanly into the start.
7. **No effects needed.** This reel has no whooshes or risers. It matches Dana's
   preference for few, purposeful sounds.
