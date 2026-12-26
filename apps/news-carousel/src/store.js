// Durable JSON state. Fine on a persistent host; a fresh cloud worker needs external storage instead.
import fs from 'node:fs';
import path from 'node:path';

const EMPTY = { newsletters: {}, stories: {}, jobs: {}, ledger: [], runs: [] };

export class Store {
  constructor(file) {
    this.file = file;
    this.data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : structuredClone(EMPTY);
    for (const k of Object.keys(EMPTY)) this.data[k] ??= structuredClone(EMPTY[k]);
  }
  save() {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = this.file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2));
    fs.renameSync(tmp, this.file); // atomic replace: a crash never leaves half a file
  }
  findStoryByKey({ url, entityKey }) {
    // Latest revision wins, so an update is compared with the newest version, not the original.
    return Object.values(this.data.stories)
      .filter(s => (url && s.canonicalUrls.includes(url)) || s.entityKey === entityKey)
      .sort((a, b) => (b.revision ?? 1) - (a.revision ?? 1))[0];
  }
}
