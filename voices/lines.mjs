// Everything that is said in the game, and in whose voice. Taken from the game itself, so that nothing is left out.
import { readFileSync } from 'node:fs';
import { LINES, VOICES } from '../src/sim/people.js';
import { ACT, REMARKS } from '../src/sim/barend.js';
import { DUO } from '../src/sim/duo.js';
import { VOICE } from '../src/sim/scenes.js';

const STORY = ['missions', 'tour', 'dweil'].map((f) => readFileSync(new URL(`../src/sim/${f}.js`, import.meta.url), 'utf8')).join('\n');
const clean = (s) => s.replace(/\\(.)/g, '$1');
// Where the recording of a line lives: takes/<voice>/<the line itself>.ogg
export const file = (who, text) => `takes/${who}/${text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90)}.ogg`;

export function script() {
  const all = [];
  for (const [, who, text] of STORY.matchAll(/\['([SBRFKWTA])', '((?:[^'\\]|\\.)*)'/g)) all.push({ who: VOICE[who] ?? who, text: clean(text), kind: 'story' });
  for (const [, who, text] of STORY.matchAll(/(?:spoken\(|speak\(s, )'([SBRFKWTA])', '((?:[^'\\]|\\.)*)'/g)) all.push({ who: VOICE[who] ?? who, text: clean(text), kind: 'story' });
  for (const [who, kinds] of Object.entries(VOICES)) for (const kind of kinds) for (const text of LINES[kind]) all.push({ who, text, kind });
  for (const text of ACT.flat()) all.push({ who: 'B', text, kind: 'act' }); for (const text of Object.values(REMARKS).flat()) all.push({ who: 'B', text, kind: 'remark' }); for (const [who, { places }] of Object.entries(DUO)) for (const { line } of places) all.push({ who, text: line, kind: 'swap' });
  all.push({ who: 'R', text: 'Harder!', kind: 'song' });
  return all.filter((a, i) => all.findIndex((b) => b.who === a.who && b.text === a.text) === i);
}
if (process.argv[1]?.endsWith('lines.mjs')) console.log(JSON.stringify(script().map((l) => ({ ...l, file: file(l.who, l.text) })), null, 1));
