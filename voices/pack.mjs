// Packs the recordings in voices/takes for the game: the sound into dist/voices.js, how long each of them lasts into src/sim/takes.js.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { script } from './lines.mjs';

const here = (f) => new URL(f, import.meta.url);
// Where the recording of a line lives: takes/<voice>/<the line itself>.ogg
export const file = (who, text) => `takes/${who}/${text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90)}.ogg`;
// Seconds of sound in an Ogg Opus file: its last page says how many samples have gone by, its first one how many of those to skip.
export function seconds(b) {
  const page = b.lastIndexOf('OggS'); const head = b.indexOf('OpusHead'); if (page < 0 || head < 0) throw new Error('not an Ogg Opus file');
  return (Number(b.readBigInt64LE(page + 6)) - b.readUInt16LE(head + 10)) / 48000;
}

export function pack() {
  const sound = {}; const takes = {}; const missing = [];
  for (const { who, text } of script()) {
    const f = here(file(who, text)); if (!existsSync(f)) { missing.push(`${who}: ${text}`); continue; }
    const b = readFileSync(f); (sound[who] ??= {})[text] = b.toString('base64'); (takes[who] ??= {})[text] = Math.round(seconds(b) * 100) / 100;
  }
  return { sound, takes, missing };
}

if (process.argv[1]?.endsWith('pack.mjs')) {
  const { sound, takes, missing } = pack(); mkdirSync(here('../dist'), { recursive: true });
  writeFileSync(here('../dist/voices.js'), `globalThis.VOICES=${JSON.stringify(sound)};\n`);
  const rows = Object.entries(takes).map(([who, all]) => `  ${who}: {\n${Object.entries(all).map(([text, t]) => `    ${JSON.stringify(text)}: ${t},\n`).join('')}  },\n`);
  writeFileSync(here('../src/sim/takes.js'), `// Written by voices/pack.mjs: how many seconds each recorded line lasts, by voice.\nexport const TAKES = {\n${rows.join('')}};\n`);
  const n = Object.values(takes).reduce((s, a) => s + Object.keys(a).length, 0); console.log(`${n} recordings packed${missing.length ? `, ${missing.length} lines have none:\n${missing.join('\n')}` : ''}`);
}
