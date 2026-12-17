# Revision requests between roles

How specialists ask each other for changes without crossing ownership. First used by
`sound-curator`; any role can use it.

## Ownership

| Layer | Owner | Others may |
| --- | --- | --- |
| Words: hooks, spoken script, on-screen text, caption, CTA, emphasis | `content-writer` | request a change |
| Visuals: beats or slides, layouts, motion, timing of actions, transitions, reveals | `creative-director` | request a change |
| Sound: music, effects, pauses for sound, levels, mix notes | `sound-curator` | request a change |
| Facts | `news-journalist` or `technical-guide` | flag a gap |

No role edits another role's file. A request names the exact place and the change it
wants; the owner accepts, changes it differently, or declines with a reason.

## One content ID, one revision

- Every file in `work/<content-id>/` starts with `content_id: <id> · revision: <n>`,
  except the presenter script `script.txt`, which holds only the words Dana says;
  its revision is the `script:` line at the top of `copy.md`.
  The revision is the one in `work/<id>/request.md` (later `handoff.json`), set by the
  manager.
- The manager increments the revision when an accepted change alters `copy.md` or
  `visual-plan.md` after another role has used it. Files written for an older revision
  are stale until their owner rechecks them.
- `sound.md` also records `based_on: copy.md r<n>, visual-plan.md r<n>`.

## The log: `work/<id>/requests.md`

Append-only. One block per request:

```markdown
## REQ-<k> · <from-role> -> <to-role> · revision <n> · open
Where: visual-plan.md beat 4 (or copy.md beat 6, line 2)
Ask: <the specific change>
Why: <the reason in the requester's own layer>

### Response · <to-role> · revision <n> · accepted | changed | declined
<what the owner changed, or why not>
```

Status moves `open` -> `answered` only when a response block exists. A request with no
response was not answered; never report it as agreed.

## Delivery

- Native messaging: Claude Code subagents cannot message each other here (only the
  manager delegates, and specialists have no `Agent` tool). If a future runtime offers
  agent-to-agent messaging, use it and still record every request and response in the
  log.
- Otherwise the manager passes them: after a specialist hands back with open requests,
  the manager invokes the owner role with the request block, the content ID, the
  revision, and the files to read; the owner writes its response block and updates its
  own file; the manager then re-invokes the requester to recheck.
- The manager tells Dana which requests were answered, which were declined, and which
  are still open. Two rounds per request at most; after that, Dana decides.
