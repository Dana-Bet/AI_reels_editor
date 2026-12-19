#!/usr/bin/env node
// Generates the cinematic scenes the creative director planned for a reel, using
// the official Higgsfield CLI (@higgsfield/cli) signed in to the user's own
// Higgsfield subscription. Generation spends subscription credits, so it runs
// only after the user approved the exact scene list (see
// docs/workflows/cinematic-scenes.md).
//
//   node scripts/higgsfield-scenes.mjs <content-id> cost
//   node scripts/higgsfield-scenes.mjs <content-id> generate
//
// Input:  work/<content-id>/scenes.json
// Output: work/<content-id>/scenes/<scene-id>.mp4, cost.json, manifest.json
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [contentId, mode] = process.argv.slice(2);
if (!contentId || !['cost', 'generate'].includes(mode)) {
  console.error('Usage: node scripts/higgsfield-scenes.mjs <content-id> cost|generate');
  process.exit(2);
}

const workDir = join(root, 'work', contentId);
const plan = readJson(join(workDir, 'scenes.json'));
if (!plan) fail(`Missing work/${contentId}/scenes.json (written by creative-director)`);
const outDir = join(workDir, 'scenes');
mkdirSync(outDir, { recursive: true });

const defaults = {
  model: plan.model ?? 'seedance_2_5',
  aspect_ratio: plan.aspect_ratio ?? '9:16',
  resolution: plan.resolution ?? '1080p',
};

// Run the CLI through Node so no shell parses the prompt (works on Windows too).
function cliEntry() {
  if (process.env.HIGGSFIELD_CLI) return process.env.HIGGSFIELD_CLI;
  const npmRoot = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['root', '-g'], { encoding: 'utf8', shell: process.platform === 'win32' });
  const entry = join((npmRoot.stdout ?? '').trim(), '@higgsfield', 'cli', 'bin', 'higgsfield.js');
  if (existsSync(entry)) return entry;
  fail('Higgsfield CLI not found. Install it with: npm install -g @higgsfield/cli  (or set HIGGSFIELD_CLI to its bin/higgsfield.js)');
}
const entry = cliEntry();
function hf(args) {
  const r = spawnSync(process.execPath, [entry, ...args, '--json', '--no-color'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) {
    const msg = `${r.stderr || ''}${r.stdout || ''}`.trim();
    if (/not authenticated|session expired|login/i.test(msg)) fail('Higgsfield is not signed in on this machine. Run: higgsfield auth login');
    if (/workspace/i.test(msg)) fail(`${msg}\nPick the workspace once with: higgsfield workspace list, then higgsfield workspace set <id>`);
    fail(`higgsfield ${args[0]} ${args[1]} failed: ${msg}`);
  }
  try { return JSON.parse(r.stdout); } catch { return r.stdout; }
}

function sceneArgs(scene) {
  const model = scene.model ?? defaults.model;
  const params = {
    prompt: scene.prompt,
    duration: String(scene.duration ?? 5),
    aspect_ratio: scene.aspect_ratio ?? defaults.aspect_ratio,
    resolution: scene.resolution ?? defaults.resolution,
    ...(scene.params ?? {}),
  };
  const args = [model];
  for (const [k, v] of Object.entries(params)) args.push(`--${k}`, String(v));
  for (const flag of ['start_image', 'end_image']) {
    if (!scene[flag]) continue;
    const path = resolve(root, scene[flag]);
    if (!existsSync(path)) fail(`Scene ${scene.id}: ${flag} not found: ${scene[flag]}`);
    args.push(`--${flag.replace('_', '-')}`, path);
  }
  return args;
}

const scenes = plan.scenes ?? [];
if (!scenes.length) fail('scenes.json has no scenes');
for (const s of scenes) {
  if (!/^[a-z0-9-]+$/.test(s.id ?? '')) fail(`Scene id must be kebab-case: ${JSON.stringify(s.id)}`);
  if (!s.prompt) fail(`Scene ${s.id} has no prompt`);
}

if (mode === 'cost') {
  const costs = scenes.map(s => ({ id: s.id, estimate: hf(['generate', 'cost', ...sceneArgs(s)]) }));
  writeFileSync(join(outDir, 'cost.json'), JSON.stringify({ checked: new Date().toISOString(), costs }, null, 2));
  for (const c of costs) console.log(`${c.id}: ${JSON.stringify(c.estimate)}`);
  console.log(`Wrote work/${contentId}/scenes/cost.json. Show these credits to the user before generating.`);
  process.exit(0);
}

// generate: needs the user's approval recorded in the handoff.
const handoff = readJson(join(workDir, 'handoff.json'));
if (handoff?.approvals?.higgsfield_scenes !== true) {
  fail('Not approved. Set "approvals": { "higgsfield_scenes": true } in the handoff only after the user approved the scene list and its credit cost.');
}
const manifestPath = join(outDir, 'manifest.json');
const manifest = readJson(manifestPath) ?? { scenes: {} };
for (const scene of scenes) {
  const file = join(outDir, `${scene.id}.mp4`);
  if (existsSync(file)) { console.log(`${scene.id}: already generated, skipped`); continue; }
  console.log(`${scene.id}: generating (${scene.model ?? defaults.model}, ${scene.duration ?? 5}s)...`);
  const result = hf(['generate', 'create', ...sceneArgs(scene), '--wait', '--wait-timeout', '25m', '--wait-interval', '5s']);
  const url = findMediaUrl(result);
  if (!url) fail(`${scene.id}: no video URL in the CLI result: ${JSON.stringify(result).slice(0, 500)}`);
  const res = await fetch(url);
  if (!res.ok) fail(`${scene.id}: download failed (${res.status})`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  manifest.scenes[scene.id] = { file: `work/${contentId}/scenes/${scene.id}.mp4`, prompt: scene.prompt, model: scene.model ?? defaults.model, job: findJobId(result), generated: new Date().toISOString() };
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`${scene.id}: saved ${manifest.scenes[scene.id].file}`);
}

function findMediaUrl(value) {
  const urls = [];
  (function walk(v) {
    if (typeof v === 'string' && /^https:\/\//.test(v)) urls.push(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  })(value);
  return urls.find(u => /\.(mp4|mov|webm)(\?|$)/i.test(u)) ?? null;
}
function findJobId(value) {
  const first = Array.isArray(value) ? value[0] : value;
  return first?.id ?? first?.job_id ?? null;
}
function readJson(path) { return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null; }
function fail(message) { console.error(message); process.exit(1); }
