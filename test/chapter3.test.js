import assert from 'node:assert/strict';
import { impact } from '../src/audio/impact.js';
import { SPECS } from '../src/sim/vehicle.js';
import { playChapter } from './bot.js';

// You catch him, or he runs into something himself.
playChapter(2, (bangs) => assert.ok(bangs.some((h) => [h.v, h.o].some((q) => q?.spec === SPECS.bakfiets) && impact(h).some(([n]) => n === 'bike')), 'the courier comes off his cargo bike without a sound'));
