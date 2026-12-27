import assert from 'node:assert/strict';
import { playTour } from './bot.js';

const inOrder = (seen, want) => want.reduce((k, w) => { const n = seen.findIndex((t, i) => i >= k && w.test(t)); assert.ok(n >= 0, `${w} is not in: ${seen.join(' | ')}`); return n + 1; }, 0);
for (const chapter of [2, 6]) playTour(1, chapter, (_, g, seen, heard) => {
  assert.equal(g.story.tour, 2); assert.equal(g.story.chapter, chapter); assert.ok(!g.kees && g.show?.stage !== 'act' && !g.peds.some((o) => o.keep && o.role === 'ped'), 'somebody was left behind');
  inOrder(seen, [/^Steal/, /Centraal/, /€20 in the hat/, /walk away/i, /hospital/, /€30 in the hat/, /Old East/, /€40 in the hat/]); assert.ok(heard.some((t) => /complained about the noise/.test(t)), 'nobody complained');
});
