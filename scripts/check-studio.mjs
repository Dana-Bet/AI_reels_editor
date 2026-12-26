#!/usr/bin/env node
// Checks the manager layer around the editor: agent definitions, the capability
// registry, root instruction sync, and that every repository path the manager
// docs and agents point at still exists (the main risk after moving the editor).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let errors = 0;
const fail = message => { console.error(message); errors++; };
const read = rel => readFileSync(join(root, rel), 'utf8');

if (!readFileSync(join(root, 'AGENTS.md')).equals(readFileSync(join(root, 'CLAUDE.md')))) fail('Root AGENTS.md and CLAUDE.md differ');

// Agent definitions: frontmatter, unique names, no recursive delegation.
const agentDir = join(root, '.claude/agents');
const defined = new Map();
for (const file of readdirSync(agentDir).filter(f => f.endsWith('.md'))) {
  const text = read(`.claude/agents/${file}`);
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) { fail(`Missing frontmatter: .claude/agents/${file}`); continue; }
  const name = fm[1].match(/^name:\s*([a-z0-9-]+)\s*$/m)?.[1];
  if (!name) fail(`Missing or invalid name: .claude/agents/${file}`);
  if (!/^description:\s*\S/m.test(fm[1])) fail(`Missing description: .claude/agents/${file}`);
  const tools = fm[1].match(/^tools:\s*(.+)$/m)?.[1] ?? '';
  if (!tools) fail(`No explicit tools (would inherit Agent): .claude/agents/${file}`);
  if (/\bAgent\b|\bTask\b/.test(tools)) fail(`Specialist may delegate (Agent/Task in tools): .claude/agents/${file}`);
  if (defined.has(name)) fail(`Duplicate agent name ${name}`);
  defined.set(name, `.claude/agents/${file}`);
}

// Registry.
const statuses = new Set(['planned', 'configured', 'verified', 'blocked']);
const registry = JSON.parse(read('config/agents.json'));
const listed = new Set();
for (const agent of registry.agents) {
  listed.add(agent.name);
  if (defined.get(agent.name) !== agent.definition) fail(`Registry definition mismatch for ${agent.name}`);
  if (agent.implementation && !existsSync(join(root, agent.implementation))) fail(`Missing implementation ${agent.implementation}`);
  for (const cap of agent.capabilities) {
    if (!statuses.has(cap.status)) fail(`Invalid status ${cap.status}: ${agent.name}/${cap.id}`);
    if (cap.status === 'verified' && !cap.evidence) fail(`Verified without evidence: ${agent.name}/${cap.id}`);
  }
}
for (const name of defined.keys()) if (!listed.has(name)) fail(`Agent ${name} is not in config/agents.json`);

// News sources: valid statuses, every source has a type and a role.
const sources = JSON.parse(read('config/news-sources.json'));
for (const src of sources.sources) {
  if (!statuses.has(src.status)) fail(`Invalid news source status ${src.status}: ${src.name}`);
  if (!src.type || !src.role) fail(`News source needs type and role: ${src.name}`);
  for (const user of src.used_by ?? []) if (!defined.has(user)) fail(`News source ${src.name} used by unknown agent ${user}`);
}

// Paths referenced in backticks from manager docs and agents must exist.
const docs = ['CLAUDE.md', 'README.md', 'docs/brand.md', ...readdirSync(join(root, 'docs/workflows')).map(f => `docs/workflows/${f}`), ...defined.values()];
const prefixes = /^(apps\/content-editor\/|docs\/|config\/|examples\/|scripts\/|\.claude\/|\.github\/)/;
for (const doc of docs) {
  for (const m of read(doc).matchAll(/`([^`\s]+)`/g)) {
    const path = m[1].replace(/[#:].*$/, '').replace(/\/$/, '');
    if (!prefixes.test(path) || /[<>*]/.test(path)) continue;
    if (!existsSync(join(root, path))) fail(`Broken path ${m[1]} in ${doc}`);
  }
}

// CI must point at the editor's real location.
const ci = read('.github/workflows/ci.yml');
for (const m of ci.matchAll(/working-directory:\s*(\S+)/g)) if (!existsSync(join(root, m[1]))) fail(`CI working-directory missing: ${m[1]}`);
for (const app of ['apps/content-editor', 'apps/news-carousel']) if (!existsSync(join(root, app, 'package.json'))) fail(`package.json missing at ${app}/`);

console.log(`Checked ${defined.size} agents, ${registry.agents.length} registry entries, ${docs.length} docs; ${errors} errors.`);
process.exitCode = errors ? 1 : 0;
