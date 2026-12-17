// Input adapters. Each returns { name, date, retrievedAt, raw, contentHash, sourceRef }.
import fs from 'node:fs';
import crypto from 'node:crypto';

const hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
const meta = (html, name) => html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))?.[1] ?? null;

export function manualAdapter(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return [{
    name: meta(raw, 'newsletter-name') ?? 'manual',
    date: meta(raw, 'newsletter-date'),
    retrievedAt: new Date().toISOString(),
    raw, contentHash: hash(raw), sourceRef: filePath,
  }];
}

// RSS/Atom: one newsletter issue per item. Never assume a feed exists; this only runs with a configured URL.
export async function rssAdapter(url, fetchImpl = fetch) {
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`feed ${url} returned ${res.status}`);
  const xml = await res.text();
  const items = [...xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/g)].map(m => m[0]);
  const pick = (s, tag) => s.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`))?.[1]?.trim() ?? null;
  return items.map(it => {
    const raw = pick(it, 'content:encoded') ?? pick(it, 'content') ?? pick(it, 'description') ?? '';
    return {
      name: pick(xml, 'title'),
      date: pick(it, 'pubDate') ?? pick(it, 'published') ?? pick(it, 'updated'),
      retrievedAt: new Date().toISOString(),
      raw, contentHash: hash(raw), sourceRef: pick(it, 'link') ?? url,
    };
  });
}

export function emailAdapter() {
  throw new Error('email source not configured: name the email service first, then add the narrowest read-only access filtered by sender/label');
}
