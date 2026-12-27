// With fingers on the glass, no text may ask for a key.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forFingers } from '../src/wording.js';

const KEY = /\((?:[A-Z]|Esc)\)|\bW\/S\b|\bA\/D\b|\bSpace\b|\bShift (?!over)|[Mm]ouse|\bkeyboard\b|\bE grab\b/;
// Every piece of text in quotes in these files that names a key.
const texts = ['sim/missions.js', 'sim/tour.js', 'sim/game.js', 'sim/people.js', 'main.js', 'ui.js'].flatMap((f) => [...readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)].map((m) => (m[1] ?? m[2]).replaceAll("\\'", "'"))).filter((t) => t.includes(' ') && KEY.test(t));

test('there are texts that name a key, and with fingers none of them does', () => {
  assert.ok(texts.length >= 6, `${texts.length} found`); for (const t of texts) { const n = forFingers(t); assert.ok(!KEY.test(n), `${t} -> ${n}`); assert.ok(n.trim().length > 8, t); assert.ok(!/ {2}|\s$|undefined/.test(n), n); }
});
test('what names no key stays exactly as it was', () => { for (const t of ['See Fenna at the workshop', 'Load delivered. Shift over.', 'Kroket, €4', 'Lamp (broken)', '']) assert.equal(forFingers(t), t); });
test('it still says how: harder pedalling, aiming, the crane', () => {
  assert.match(forFingers('Bike redistributor. Take that one. Hold Shift to pedal harder. And nobody looks twice at a cyclist here, not even the Stadswacht.'), /^Bike redistributor\. Take that one\. Push the stick all the way to pedal harder\. And nobody/);
  assert.match(texts.map(forFingers).join('\n'), /let go/i); assert.equal(forFingers('Pause (P) to retry the chapter'), 'Pause to retry the chapter');
});
