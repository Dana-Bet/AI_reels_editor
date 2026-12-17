// Verification: a story becomes a factual post only when a primary source supports it.
import { normalizeUrl } from './extract.js';

const PRIMARY = new Set(['official_announcement', 'documentation', 'release_notes', 'primary_research']);

// Demo resolver/verifier backed by a MOCK evidence fixture (no network).
export function mockEvidence(evidence) {
  return {
    label: 'mock',
    resolve: url => normalizeUrl(evidence.redirects[normalizeUrl(url)] ?? url),
    fetchPage: url => evidence.pages[url] ?? null,
  };
}

// Live mode needs Claude + web access in the scheduled environment. Not wired in this version.
export function liveEvidence() {
  return {
    label: 'live',
    resolve: () => { throw new Error('live verification not configured'); },
    fetchPage: () => { throw new Error('live verification not configured'); },
  };
}

export function verifyStory(story, ev) {
  const canonicalUrls = [...new Set(story.links.map(ev.resolve))];
  const sources = canonicalUrls.map(url => ({ url, page: ev.fetchPage(url) }));
  const primary = sources.filter(s => s.page && PRIMARY.has(s.page.kind));
  if (!primary.length) {
    const kinds = sources.map(s => s.page?.kind ?? 'unreachable').join(', ');
    return { status: 'needs_review', canonicalUrls, sources, reason: `No primary source. Found only: ${kinds}.` };
  }
  return { status: 'verified', canonicalUrls, sources, primary: primary[0] };
}

// Every claim on a slide must map to a fact. A claim shown as known but missing in the source blocks the story.
export function checkClaims(draft, primary) {
  const facts = { ...primary.page.facts, published: primary.page.published };
  const rows = [];
  const problems = [];
  draft.slides.forEach((slide, i) => {
    const entries = slide.rows ? slide.rows.map(r => ({ claims: r.claims, shownAsKnown: r.verified, label: r.label }))
      : [{ claims: slide.claims ?? [], shownAsKnown: true }];
    for (const e of entries) for (const key of e.claims) {
      const value = facts[key] ?? null;
      const supported = value !== null && value !== undefined;
      rows.push({ slide: i + 1, claim: key, supported, value, source: primary.url });
      if (!supported && e.shownAsKnown) problems.push(`slide ${i + 1}: "${key}" presented as fact but missing from source`);
      if (supported && e.shownAsKnown === false) problems.push(`slide ${i + 1}: "${key}" marked unknown but source has it`);
    }
  });
  return { rows, problems };
}
