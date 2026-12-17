// One run: ingest -> extract -> dedupe -> verify -> write -> claim check -> render -> export -> review index.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Store } from './store.js';
import { extractStories, entityKey, storyId } from './extract.js';
import { verifyStory, checkClaims } from './verify.js';
import { renderSlides } from './render.js';
import { writeStoryPreview, writeReviewIndex } from './preview.js';

const factsHash = p => crypto.createHash('sha256').update(JSON.stringify(p?.page ?? null)).digest('hex').slice(0, 12);

export async function runPipeline({ config, newsletters, evidence, writer, render = renderSlides, log = console.log }) {
  const store = new Store(config.storage.state_path);
  const outRoot = config.storage.output_dir;
  const demo = config.mode === 'demo';
  const summary = { newsletters: 0, skippedNewsletters: 0, stories: 0, ready: [], needs_review: [], duplicates: [], layout_failed: [], revisions: [] };

  for (const nl of newsletters) {
    if (store.data.newsletters[nl.contentHash]?.done) { summary.skippedNewsletters++; log(`skip newsletter ${nl.name} (${nl.contentHash}): already processed`); continue; }
    store.data.newsletters[nl.contentHash] = { name: nl.name, date: nl.date, retrievedAt: nl.retrievedAt, sourceRef: nl.sourceRef, done: false };
    store.save();
    summary.newsletters++;

    for (const raw of extractStories(nl)) {
      summary.stories++;
      const v = verifyStory(raw, evidence);
      const key = entityKey(raw);
      let id = storyId(raw);
      const prior = store.findStoryByKey({ url: v.canonicalUrls.find(u => store.findStoryByKey({ url: u })), entityKey: key });
      let revisionOf = null;
      if (prior) {
        const unchanged = prior.factsHash === factsHash(v.primary) || v.status !== 'verified';
        if (unchanged && ['ready', 'needs_review'].includes(prior.status)) {
          summary.duplicates.push(`${raw.headline} -> ${prior.id}`);
          prior.seenIn = [...new Set([...(prior.seenIn ?? []), nl.contentHash])];
          prior.canonicalUrls = [...new Set([...prior.canonicalUrls, ...v.canonicalUrls])];
          store.save();
          continue;
        }
        if (!unchanged) { revisionOf = prior.id; id = `${prior.id.replace(/-r\d+$/, '')}-r${(prior.revision ?? 1) + 1}`; summary.revisions.push(id); }
        // else: prior run stopped mid-way (e.g. rendering) -> resume the same id
      }

      const s = store.data.stories[id] = {
        ...(store.data.stories[id] ?? {}),
        id, entityKey: key, revision: revisionOf ? (prior.revision ?? 1) + 1 : 1, revisionOf,
        headline: raw.headline,
        newsletter: { name: nl.name, date: nl.date, retrievedAt: nl.retrievedAt, contentHash: nl.contentHash },
        announcementDate: v.primary?.page?.published ?? null,
        canonicalUrls: v.canonicalUrls,
        sources: v.sources.map(x => ({ url: x.url, kind: x.page?.kind ?? 'unreachable', publisher: x.page?.publisher, published: x.page?.published })),
        verification: evidence.label,
        factsHash: factsHash(v.primary),
        createdAt: store.data.stories[id]?.createdAt ?? new Date().toISOString(),
        stages: { ...(store.data.stories[id]?.stages ?? {}), verified: new Date().toISOString() },
      };
      const dir = path.join(outRoot, id);
      fs.mkdirSync(dir, { recursive: true });

      if (v.status !== 'verified') {
        Object.assign(s, { status: 'needs_review', reason: v.reason });
        finish(s, dir, demo, store, summary);
        continue;
      }

      const draft = writer.write(s);
      const claims = checkClaims(draft, v.primary);
      s.claims = claims.rows;
      if (claims.problems.length) {
        Object.assign(s, { status: 'needs_review', reason: claims.problems.join('; ') });
        finish(s, dir, demo, store, summary);
        continue;
      }
      s.caption = draft.caption;
      s.illustration = config.illustrations?.enabled ? { status: 'pending' } : { status: 'disabled', reason: 'template only' };
      s.cost = { note: 'אין עלות: ללא יצירה בתשלום' };
      s.stages.rendering = new Date().toISOString();
      s.status = 'rendering';
      store.save();

      const { files, issues } = await render(draft, { series: config.series, demo }, dir);
      if (issues.length) {
        Object.assign(s, { status: 'layout_failed', reason: issues.map(i => `slide ${i.slide}: ${i.issue}`).join('; ') });
        finish(s, dir, demo, store, summary);
        continue;
      }
      s.outputs = { slides: files };
      s.stages.rendered = new Date().toISOString();
      fs.writeFileSync(path.join(dir, 'caption.txt'), draft.caption);
      fs.writeFileSync(path.join(dir, 'content.json'), JSON.stringify({ id, series: config.series, demo, slides: draft.slides, caption: draft.caption }, null, 2));
      s.status = 'ready';
      finish(s, dir, demo, store, summary);
    }
    store.data.newsletters[nl.contentHash].done = true;
    store.save();
  }

  const line = `${summary.newsletters} newsletters (${summary.skippedNewsletters} skipped), ${summary.stories} stories: ${summary.ready.length} ready, ${summary.needs_review.length} needs_review, ${summary.duplicates.length} duplicates, ${summary.layout_failed.length} layout_failed`;
  store.data.runs.push({ at: new Date().toISOString(), summary: line });
  store.save();
  fs.mkdirSync(outRoot, { recursive: true });
  writeReviewIndex(store, outRoot, demo);
  log(line);
  return { summary, store };
}

function finish(s, dir, demo, store, summary) {
  fs.writeFileSync(path.join(dir, 'sources.json'), JSON.stringify({
    id: s.id, status: s.status, reason: s.reason ?? null, demo, verification: s.verification,
    newsletter: s.newsletter, announcementDate: s.announcementDate, sources: s.sources, claims: s.claims ?? [],
    illustration: s.illustration ?? null, revisionOf: s.revisionOf,
  }, null, 2));
  writeStoryPreview(s, dir, demo);
  summary[s.status]?.push(s.id);
  store.save();
}
