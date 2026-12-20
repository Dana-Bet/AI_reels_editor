// Slide text + caption. Demo reads a prepared draft for the fictional story; live mode would ask Claude.
import fs from 'node:fs';
import path from 'node:path';

export function fixtureWriter(dir) {
  return {
    label: 'fixture',
    write(story) {
      const f = path.join(dir, `${story.id}.json`);
      if (!fs.existsSync(f)) throw new Error(`no demo draft for ${story.id}`);
      // Photo and screenshot paths in a draft are relative to the drafts folder.
      return { ...JSON.parse(fs.readFileSync(f, 'utf8')), _baseDir: dir };
    },
  };
}

export function claudeWriter() {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('live writer not configured: set ANTHROPIC_API_KEY in the environment or secret store (never in chat or config files)');
  throw new Error('live writer not wired in this version');
}
