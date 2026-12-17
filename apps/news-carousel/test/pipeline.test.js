import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { manualAdapter } from '../src/ingest.js';
import { mockEvidence } from '../src/verify.js';
import { fixtureWriter } from '../src/write.js';
import { runPipeline } from '../src/pipeline.js';
import { renderSlides } from '../src/render.js';
import { Store } from '../src/store.js';
import { Budget } from '../src/budget.js';
import { createMockProvider, generateIllustration } from '../src/providers/mock-illustration.js';

const evidence = () => mockEvidence(JSON.parse(fs.readFileSync('fixtures/demo-evidence.json', 'utf8')));
const writer = fixtureWriter('fixtures/demo-drafts');
const fakeRender = async (draft, ctx, dir) => ({ files: draft.slides.map((_, i) => `slides/0${i + 1}.png`), issues: [] });
function cfg() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-'));
  return { mode: 'demo', series: 'AI בגובה העיניים', storage: { state_path: `${d}/state.json`, output_dir: `${d}/out` }, illustrations: { enabled: false } };
}
const run = (config, extra = {}) => runPipeline({ config, newsletters: manualAdapter('fixtures/demo-newsletter.html'), evidence: evidence(), writer, render: fakeRender, log: () => {}, ...extra });

test('multiple stories per newsletter are extracted; in-issue duplicate is merged', async () => {
  const { summary } = await run(cfg());
  assert.equal(summary.stories, 3);
  assert.deepEqual(summary.ready, ['brightloom-lumi-notes-family-planner']);
  assert.equal(summary.duplicates.length, 1);
});

test('missing primary evidence -> needs_review with reason, no slides', async () => {
  const c = cfg();
  const { summary, store } = await run(c);
  const s = store.data.stories['orbitly-orbitly-voice-instant-translation'];
  assert.equal(s.status, 'needs_review');
  assert.match(s.reason, /No primary source/);
  assert.ok(!fs.existsSync(path.join(c.storage.output_dir, s.id, 'slides')));
});

test('same newsletter twice is skipped; same story in a new email is a duplicate, not a new post', async () => {
  const c = cfg();
  await run(c);
  const again = await run(c);
  assert.equal(again.summary.skippedNewsletters, 1);
  const nl = manualAdapter('fixtures/demo-newsletter.html');
  nl[0] = { ...nl[0], raw: nl[0].raw + '<!-- resent -->', contentHash: 'different' };
  const third = await runPipeline({ config: c, newsletters: nl, evidence: evidence(), writer, render: fakeRender, log: () => {} });
  assert.equal(third.summary.ready.length, 0);
  assert.equal(third.summary.duplicates.length, 3);
});

test('substantive update becomes a linked revision', async () => {
  const c = cfg();
  await run(c);
  const ev = JSON.parse(fs.readFileSync('fixtures/demo-evidence.json', 'utf8'));
  ev.pages['https://brightloom.example/blog/family-planner'].facts.status = 'generally available';
  const nl = manualAdapter('fixtures/demo-newsletter.html'); nl[0].contentHash = 'update';
  fs.mkdirSync('/tmp/drafts-r2', { recursive: true });
  fs.copyFileSync('fixtures/demo-drafts/brightloom-lumi-notes-family-planner.json', '/tmp/drafts-r2/brightloom-lumi-notes-family-planner-r2.json');
  const r = await runPipeline({ config: c, newsletters: nl, evidence: mockEvidence(ev), writer: fixtureWriter('/tmp/drafts-r2'), render: fakeRender, log: () => {} });
  assert.deepEqual(r.summary.revisions, ['brightloom-lumi-notes-family-planner-r2']);
  assert.equal(r.store.data.stories['brightloom-lumi-notes-family-planner-r2'].revisionOf, 'brightloom-lumi-notes-family-planner');
});

test('resumed run: a story interrupted while rendering is finished, not duplicated', async () => {
  const c = cfg();
  const crash = async () => { throw new Error('worker killed'); };
  await assert.rejects(run(c, { render: crash }));
  const mid = new Store(c.storage.state_path);
  assert.equal(mid.data.stories['brightloom-lumi-notes-family-planner'].status, 'rendering');
  const r = await run(c);
  assert.deepEqual(r.summary.ready, ['brightloom-lumi-notes-family-planner']);
});

test('Hebrew overflow is detected by the real renderer and blocks export', async () => {
  const d = JSON.parse(fs.readFileSync('fixtures/demo-drafts/brightloom-lumi-notes-family-planner.json', 'utf8'));
  d.slides[2].body = 'משפט ארוך מאוד שחוזר על עצמו שוב ושוב כדי לבדוק גלישה. '.repeat(30);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ovf-'));
  const { issues } = await renderSlides(d, { series: 'AI בגובה העיניים', demo: true }, dir);
  assert.ok(issues.some(i => i.slide === 3 && i.issue === 'hebrew_overflow'));
});

test('budget exceeded -> paid generation held, template fallback recorded', async () => {
  const store = new Store(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b-')), 's.json'));
  const budget = new Budget(store, { per_item: { credits: 1 }, daily: { credits: 10 }, monthly: { credits: 100 } });
  const provider = createMockProvider({ costPerImage: 2 });
  const r = await generateIllustration({ provider, store, budget, storyId: 'x', prompt: 'p' });
  assert.equal(r.status, 'held');
  assert.equal(r.fallback, 'template_only');
  assert.equal(provider.submittedCount(), 0);
  assert.equal(budget.check('USD', null), 'cost unknown: holding paid generation');
});

test('provider timeout after submit is reconciled, never resubmitted; rerun resumes', async () => {
  const store = new Store(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 't-')), 's.json'));
  const budget = new Budget(store, { per_item: { credits: 5 }, daily: { credits: 10 }, monthly: { credits: 100 } });
  const provider = createMockProvider({ failSubmitAfterSend: true });
  const r = await generateIllustration({ provider, store, budget, storyId: 'x', prompt: 'p' });
  assert.equal(r.status, 'succeeded');
  assert.equal(r.mock, true);
  assert.equal(provider.submittedCount(), 1);
  const again = await generateIllustration({ provider, store, budget, storyId: 'x', prompt: 'p' });
  assert.equal(again.resumed, true);
  assert.equal(provider.submittedCount(), 1);
  const units = new Set(store.data.ledger.map(e => e.unit));
  assert.deepEqual([...units], ['credits']);
});
