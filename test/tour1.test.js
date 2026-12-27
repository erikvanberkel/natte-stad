import assert from 'node:assert/strict';
import { playTour } from './bot.js';

const inOrder = (seen, want) => want.reduce((k, w) => { const n = seen.findIndex((t, i) => i >= k && w.test(t)); assert.ok(n >= 0, `${w} is not in: ${seen.join(' | ')}`); return n + 1; }, 0);
for (const chapter of [2, 6]) playTour(0, chapter, (_, g, seen) => {
  assert.equal(g.story.tour, 1); assert.equal(g.story.chapter, chapter); assert.ok(!g.kees && g.show?.stage !== 'act' && !g.peds.some((o) => o.keep && o.role === 'ped'), 'somebody was left behind');
  inOrder(seen, [/^Follow/, /take the loudspeaker/, /market/, /ten people/, /walk away/i]);
});
