// Tiny JSON-file store. Enough for a pilot of a few schools on one server;
// swap for PostgreSQL before scaling (see docs/architecture.md).
import fs from 'node:fs';
import path from 'node:path';

export class Store {
  constructor(file, initial) {
    this.file = file;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    this.data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : structuredClone(initial);
    for (const k of Object.keys(initial)) if (!(k in this.data)) this.data[k] = structuredClone(initial[k]);
    this.timer = null;
    this.saveNow();
  }
  save() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.saveNow(), 200);
  }
  saveNow() {
    const tmp = this.file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 1));
    fs.renameSync(tmp, this.file);
  }
}
