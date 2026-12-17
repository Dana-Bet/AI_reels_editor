#!/usr/bin/env node
// Manual run:  node src/cli.js run --config config/config.example.json
import fs from 'node:fs';
import path from 'node:path';
import { manualAdapter, rssAdapter, emailAdapter } from './ingest.js';
import { mockEvidence, liveEvidence } from './verify.js';
import { fixtureWriter, claudeWriter } from './write.js';
import { runPipeline } from './pipeline.js';

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : null; };
if (args[0] !== 'run') { console.log('usage: node src/cli.js run --config <file> [--input <newsletter.html>]'); process.exit(1); }

const config = JSON.parse(fs.readFileSync(opt('config') ?? 'config/config.example.json', 'utf8'));
const demo = config.mode === 'demo';
if (config.schedule?.enabled) console.warn('note: schedule is configured but this command is a single manual run');

let newsletters;
const src = config.source;
if (opt('input') || src.type === 'manual') newsletters = manualAdapter(opt('input') ?? src.manual_path);
else if (src.type === 'rss') newsletters = await rssAdapter(src.rss_url);
else newsletters = emailAdapter(src.email);

// --evidence / --drafts: a manual run with facts fetched from primary sources and text written in this session.
const evidence = opt('evidence') ? { ...mockEvidence(JSON.parse(fs.readFileSync(opt('evidence'), 'utf8'))), label: 'manual-fetch' }
  : demo ? mockEvidence(JSON.parse(fs.readFileSync('fixtures/demo-evidence.json', 'utf8'))) : liveEvidence();
const writer = opt('drafts') ? fixtureWriter(opt('drafts')) : demo ? fixtureWriter('fixtures/demo-drafts') : claudeWriter();
const { summary } = await runPipeline({ config, newsletters, evidence, writer });
console.log(JSON.stringify(summary, null, 2));
console.log('review:', path.resolve(config.storage.output_dir, 'index.html'));
