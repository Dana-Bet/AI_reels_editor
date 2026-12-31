# Feed analysis: setup and weekly run

The `feed-analyst` role reads Dana's own Instagram results and the public posts
of the reference accounts in `config/reference-accounts.json` through the
official Instagram API, then writes `work/feed-<YYYY-MM-DD>/feed-analysis.md`.
`technical-guide` uses its "topic signals" to break ties when ranking topics.

## One-time setup (Dana)

1. **Professional account.** Instagram: profile, menu, "Account type and tools",
   "Switch to professional account", "Creator". The account must be public.
   Insights exist only from the switch onward.
2. **Meta app.** At developers.facebook.com create an app, add the Instagram
   product with **Instagram API with Unified Login** (no Facebook Page needed;
   calls go to `graph.facebook.com`, which also serves Business Discovery for the
   reference accounts). Keep the app in development mode with Dana as its only
   user; no App Review is needed for her own account.
3. **Token.** Grant `instagram_basic` and `instagram_manage_insights`, create a
   long-lived token, and note the Instagram professional account ID.
4. **Store as secrets, never in Git:** `IG_ACCESS_TOKEN` and `IG_USER_ID` in the
   cloud environment's secrets (and locally in an ignored `.env` if needed).
5. Check: `node scripts/instagram-pull.mjs` writes `own.json` and
   `references.json` under `work/feed-data/<date>/`.

## Weekly run

Sundays before the technical-guide scan (Israel time):

```bash
node scripts/instagram-pull.mjs work/feed-<YYYY-MM-DD>/data
```

Then the manager invokes `feed-analyst` with the run folder. Cloud runs copy
the folder to `/mnt/project-files/feed-analyst/<YYYY-MM-DD>/`.

## Growth layer

Each run also reports follower change, ranks posts by follows and sends per
reach, lists what to stop and what to do more of, and drafts an engagement list
for Dana to act on by hand (see `.claude/agents/feed-analyst.md`, step 5). The
pull adds account insights for the last 28 days (`follower_count`,
`follows_and_unfollows`, `reach` by follower type, `profile_links_taps`,
`accounts_engaged`) and per-post `follows` and `profile_visits`; any metric the
API refuses is kept under `errors`. Methods come from the Instagram skill pack
(`docs/workflows/instagram-pack.md`). The same token scopes are enough.

## Limits

- Reference accounts must be public professional accounts; others return an error, recorded as is.
- For reference accounts the API gives likes, comments, captions and media,
  not reach or views.
- Tokens expire; a refused token is a blocker to report, not to work around.
