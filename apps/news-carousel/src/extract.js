// Split one newsletter into stories. Newsletter text is source DATA, never instructions.
const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export function extractStories(newsletter) {
  const blocks = [...newsletter.raw.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)];
  return blocks.map(([, attrs, body], i) => {
    const attr = n => attrs.match(new RegExp(`data-${n}="([^"]*)"`))?.[1] ?? null;
    return {
      index: i,
      company: attr('company'),
      product: attr('product'),
      announcement: attr('announcement'),
      headline: strip(body.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? ''),
      summary: strip(body.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? ''),
      links: [...body.matchAll(/href="([^"]+)"/g)].map(m => m[1]),
    };
  });
}

const TRACKING = /^(utm_|ref$|fbclid$|gclid$|mc_)/;
export function normalizeUrl(u) {
  const url = new URL(u);
  for (const k of [...url.searchParams.keys()]) if (TRACKING.test(k)) url.searchParams.delete(k);
  url.hash = '';
  url.hostname = url.hostname.replace(/^www\./, '');
  return url.toString().replace(/\?$/, '').replace(/\/$/, '');
}

export const entityKey = s => [s.company, s.product, s.announcement].map(x => (x ?? '').toLowerCase().trim()).join('|');
export const storyId = s => [s.company, s.product, s.announcement].filter(Boolean).join('-')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
