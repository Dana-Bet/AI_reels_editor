#!/usr/bin/env node
// Moves the editor's local, Git-ignored working data from the repository root
// (pre-migration layout) into apps/content-editor/ (current layout).
//
// Dry run by default. Nothing is deleted or overwritten: an entry is moved only
// when the destination does not exist yet. Run it once after checking out the
// AI Content Studio layout, with no editor job or scheduled inbox run active.
//
//   node scripts/move-editor-local-data.mjs           show what would move
//   node scripts/move-editor-local-data.mjs --apply   move it
import { existsSync, renameSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const editor = join(root, 'apps', 'content-editor');
const apply = process.argv.includes('--apply');

// Ignored entries the editor's scripts resolve relative to their own root.
// node_modules is listed last: moving it is optional (npm ci in the editor also works).
const entries = [
  'video-projects',   // projects, footage, transcripts, renders
  'raw-media',        // brand style profiles, CapCut pack, private media
  'tmp',              // drive-inbox state.json, run lock, logs, smoke outputs
  'archives',
  'renders',
  '.env',             // credentials (never printed)
  'CLAUDE.local.md',  // personal house style
  'node_modules',
];

if (!existsSync(join(editor, 'package.json'))) {
  console.error('apps/content-editor/package.json not found. Run this from the AI Content Studio layout.');
  process.exit(1);
}

let planned = 0, skipped = 0;
for (const entry of entries) {
  const from = join(root, entry);
  const to = join(editor, entry);
  if (!existsSync(from)) continue;
  if (existsSync(to)) {
    console.log(`skip  ${entry}  (apps/content-editor/${entry} already exists; merge by hand)`);
    skipped++;
    continue;
  }
  const kind = statSync(from).isDirectory() ? 'dir ' : 'file';
  console.log(`${apply ? 'move ' : 'would move'} ${kind} ${entry} -> apps/content-editor/${entry}`);
  if (apply) renameSync(from, to);
  planned++;
}
if (!planned && !skipped) console.log('Nothing to move: no pre-migration editor data at the repository root.');
else if (!apply && planned) console.log('\nDry run only. Re-run with --apply to move these entries.');
if (skipped) process.exitCode = 2;
