// Trunks of trees.
import test from 'node:test';
import assert from 'node:assert/strict';
import { grow } from '../src/render/grow.js';
import { WOOD } from '../src/render/thicket.js';

test('a trunk seen from nearby has as many sides at the top as at the foot, or one looks through it where they change', () => {
  const plants = Object.entries(grow()).flatMap(([kind, l]) => l.map((P) => ({ kind, trunk: P.wood.filter((w) => w.order === 0).length, first: P.wood.findIndex((w) => w.order !== 0) })));
  assert.ok(plants.some((p) => p.trunk > 10)); for (const { kind, trunk, first } of plants) if (first >= 0) assert.equal(first, trunk, `${kind}: the trunk comes first`);
  const most = Math.max(...plants.filter((p) => p.first >= 0).map((p) => p.trunk)); for (const level of WOOD.slice(0, 2)) assert.ok(level[0][0] >= most, `${level[0][0]} pieces of ${level[0][1]} sides for a trunk of ${most}`);
});
