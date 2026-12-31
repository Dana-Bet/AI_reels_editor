#!/usr/bin/env node
// Pulls Dana's own Instagram results and the public posts of the fixed reference
// accounts through the official Instagram API (Unified Login, graph.facebook.com),
// for the feed-analyst role.
//
//   node scripts/instagram-pull.mjs [out-folder] [--limit 30]
//
// Needs two environment variables (never commit or print them):
//   IG_ACCESS_TOKEN  access token with instagram_basic + instagram_manage_insights
//   IG_USER_ID       Dana's Instagram professional account ID
// Optional: IG_API_VERSION (default v24.0).
//
// Writes <out-folder>/own.json and <out-folder>/references.json
// (default out-folder: work/feed-data/<YYYY-MM-DD>/). Every value is exactly what
// the API returned; a metric the API refused is recorded under `errors`, never
// estimated. Reference accounts expose only public fields (likes, comments,
// caption, media URL); their reach and views are not available and are not guessed.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const limitAt = args.indexOf('--limit');
const limit = limitAt >= 0 ? Number(args[limitAt + 1]) : 30;
const positional = args.filter((a, i) => !a.startsWith('--') && (limitAt < 0 || i !== limitAt + 1));
const today = new Date().toISOString().slice(0, 10);
const outDir = resolve(positional[0] ?? join(root, 'work/feed-data', today));

const token = process.env.IG_ACCESS_TOKEN;
const userId = process.env.IG_USER_ID;
const version = process.env.IG_API_VERSION ?? 'v24.0';
if (!token || !userId) {
  console.error('Missing IG_ACCESS_TOKEN or IG_USER_ID. See docs/workflows/feed-analysis.md (setup).');
  process.exit(2);
}

const MEDIA_FIELDS = 'id,caption,media_type,media_product_type,timestamp,permalink,like_count,comments_count';
// Requested one by one so a metric that does not apply (or was renamed) does not lose the rest.
const METRICS = {
  REELS: ['views', 'reach', 'likes', 'comments', 'shares', 'saved', 'total_interactions', 'follows', 'profile_visits', 'ig_reels_avg_watch_time', 'ig_reels_video_view_total_time'],
  FEED: ['views', 'reach', 'likes', 'comments', 'shares', 'saved', 'total_interactions', 'follows', 'profile_visits'],
};
// Account-level growth metrics for the last 28 days (feed-analyst growth layer).
// Each is requested alone; a refused or renamed metric is recorded under `errors`.
const ACCOUNT_METRICS = [
  { metric: 'follower_count', params: { period: 'day' } },
  { metric: 'follows_and_unfollows', params: { period: 'day', metric_type: 'total_value', breakdown: 'follow_type' } },
  { metric: 'reach', params: { period: 'day', metric_type: 'total_value', breakdown: 'follow_type' } },
  { metric: 'profile_links_taps', params: { period: 'day', metric_type: 'total_value' } },
  { metric: 'accounts_engaged', params: { period: 'day', metric_type: 'total_value' } },
];

async function get(path, params = {}) {
  const url = new URL(`https://graph.facebook.com/${version}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set('access_token', token);
  const res = await fetch(url);
  const body = await res.json().catch(() => ({}));
  // Error messages from the API never contain the token; still strip it defensively.
  if (!res.ok || body.error) throw new Error(String(body.error?.message ?? res.status).replaceAll(token, '***'));
  return body;
}

async function ownMedia() {
  const account = await get(userId, { fields: 'username,followers_count,media_count' });
  const media = [];
  let page = await get(`${userId}/media`, { fields: MEDIA_FIELDS, limit: String(Math.min(limit, 50)) });
  while (page) {
    media.push(...page.data);
    if (media.length >= limit || !page.paging?.cursors?.after || !page.paging?.next) break;
    page = await get(`${userId}/media`, { fields: MEDIA_FIELDS, limit: '50', after: page.paging.cursors.after });
  }
  for (const item of media.slice(0, limit)) {
    item.insights = {};
    item.errors = {};
    const metrics = item.media_product_type === 'REELS' ? METRICS.REELS : METRICS.FEED;
    for (const metric of metrics) {
      try {
        const r = await get(`${item.id}/insights`, { metric });
        item.insights[metric] = r.data?.[0]?.values?.[0]?.value ?? r.data?.[0]?.total_value?.value ?? null;
      } catch (e) {
        item.errors[metric] = e.message;
      }
    }
  }
  const until = Math.floor(Date.now() / 1000);
  const since = until - 28 * 24 * 3600;
  account.insights = {};
  account.errors = {};
  for (const { metric, params } of ACCOUNT_METRICS) {
    try {
      const r = await get(`${userId}/insights`, { metric, ...params, since: String(since), until: String(until) });
      account.insights[metric] = r.data?.[0] ?? null;
    } catch (e) {
      account.errors[metric] = e.message;
    }
  }
  account.insights_window = { since: new Date(since * 1000).toISOString(), until: new Date(until * 1000).toISOString() };
  return { account, media: media.slice(0, limit) };
}

async function references() {
  const file = join(root, 'config/reference-accounts.json');
  if (!existsSync(file)) return { error: 'config/reference-accounts.json is missing' };
  const { accounts } = JSON.parse(readFileSync(file, 'utf8'));
  const out = [];
  for (const acc of accounts.filter(a => a.platform === 'instagram')) {
    const fields = `business_discovery.username(${acc.handle}){username,followers_count,media_count,media.limit(${Math.min(limit, 50)}){${MEDIA_FIELDS},media_url}}`;
    try {
      const r = await get(userId, { fields });
      out.push({ handle: acc.handle, why: acc.why, ...r.business_discovery });
    } catch (e) {
      // Personal (non-professional) and age-gated accounts are not returned by the API.
      out.push({ handle: acc.handle, why: acc.why, error: e.message });
    }
  }
  return { accounts: out };
}

mkdirSync(outDir, { recursive: true });
const meta = { pulled_at: new Date().toISOString(), api: `graph.facebook.com/${version}` };
let failed = 0;
for (const [name, fn] of [['own.json', ownMedia], ['references.json', references]]) {
  try {
    writeFileSync(join(outDir, name), JSON.stringify({ ...meta, ...(await fn()) }, null, 2));
    console.log(`Wrote ${join(outDir, name)}`);
  } catch (e) {
    failed++;
    console.error(`${name}: ${e.message}`);
  }
}
process.exitCode = failed ? 1 : 0;
