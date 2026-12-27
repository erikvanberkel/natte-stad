// A bot that plays the story well enough to prove every chapter can be finished.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, POI, CRANE } from '../src/sim/game.js';
import { CHAPTERS } from '../src/sim/missions.js';
import { TOUR } from '../src/sim/tour.js';
import { TAKES } from '../src/sim/takes.js';
import { script } from '../voices/lines.mjs';
import { dist, wrapAngle, clamp } from '../src/core/util.js';

const DT = 1 / 60;
const idle = () => ({ mx: 0, my: 0, yaw: 0 });

// ---- a bot that plays the story ----
export function bot(g) {
  let route = null, k = 0, timer = 0, back = 0, stuck = 0, way = 1, pick = null;
  return (inp) => {
    const p = g.player;
    if (g.cutscene) { inp.skip = true; return; }
    if (!p.free) return;
    if (perform(g, inp)) return;
    const foe = g.markers.find((m) => m.kind === 'foe');
    const goal = g.waypoint ?? g.markers[0];
    if (!goal) { return; }
    const v = p.vehicle;
    const d = dist(p.x, p.z, goal.x, goal.z);
    if (g.targets.length && foe && d < 22) {
      if (v) { if (v.speed < 3) inp.enter = true; else inp.my = -1; return; }
      const a = Math.atan2(goal.x - p.x, goal.z - p.z); const h = 5 - 1.45;
      inp.yaw = a; const l = Math.hypot(d, h); inp.aim = true;
      inp.aimDir = { x: Math.sin(a) * d / l, y: h / l, z: Math.cos(a) * d / l };
      if (g.has(3)) p.item = 3; else p.item = 2;
      if (p.act <= 0) inp.attack = true;
      return;
    }
    if (!v) {
      const car = g.nearestVehicle();
      const want = g.markers.find((m) => m.kind === 'car');
      if (d > 40 || want || /^Follow/.test(g.objective)) {
        if (car && !car.locked && (!want || dist(car.x, car.z, want.x, want.z) < 1)) { inp.enter = !p.entering; return; }
        const open = (q) => { let a = p; for (const b of [...g.city.routePoints(p.x, p.z, q.x, q.z), q]) { if (!g.city.lineOfSight(a.x, a.z, b.x, b.z)) return false; a = b; } return true; }; // not in a car park between the houses, where the line on the map goes straight through a wall
        const free = (q) => q && q.alive && !q.gone && !q.locked && !q.held && q.speed < 1; if (!free(pick)) pick = null; // sticks to the car it has chosen, or it would turn round for every other one that is nearer
        const c = want ?? (pick ??= g.vehicles.filter(free).sort((a, b) => dist(a.x, a.z, p.x, p.z) - dist(b.x, b.z, p.x, p.z)).find(open));
        if (c) { timer -= DT;
          if (timer <= 0 || !route) { timer = 2; route = g.city.routePoints(p.x, p.z, c.x, c.z); k = 0; }
          while (k < route.length - 1 && dist(p.x, p.z, route[k].x, route[k].z) < 5) k++;
          const q = dist(c.x, c.z, p.x, p.z) < 16 && g.city.lineOfSight(p.x, p.z, c.x, c.z) ? c : route[k];
          inp.yaw = Math.atan2(q.x - p.x, q.z - p.z) + (stuck > 1 ? 1.2 : 0); inp.my = 1; inp.run = true; stuck = p.gait < 0.5 ? stuck + DT : Math.max(0, stuck - DT * 0.5); }
        return;
      }
      timer -= DT;
      if (timer <= 0 || !route) { timer = 2; route = g.city.routePoints(p.x, p.z, goal.x, goal.z); k = 0; }
      while (k < route.length - 1 && dist(p.x, p.z, route[k].x, route[k].z) < 5) k++;
      const q = d < 9 ? goal : route[k];
      inp.yaw = Math.atan2(q.x - p.x, q.z - p.z) + (stuck > 1 ? 1.2 : 0); inp.my = 1; inp.run = d > 3;
      stuck = p.gait < 0.5 ? stuck + DT : Math.max(0, stuck - DT * 0.5);
      if (d < 1.7) inp.use = true;
      return;
    }
    if (g.objective?.startsWith('Get out')) { if (v.speed < 2) inp.enter = true; else inp.my = v.vf > 0 ? -1 : 1; return; }
    timer -= DT;
    if (timer <= 0 || !route) { timer = 1.5; route = g.city.routePoints(v.x, v.z, goal.x, goal.z); k = 0; }
    while (k < route.length - 1 && dist(v.x, v.z, route[k].x, route[k].z) < 11 + v.speed * 0.2) k++;
    let w = d < 28 && (g.city.lineOfSight(v.x, v.z, goal.x, goal.z)) && route.length - k < 3 ? goal : route[k];
    if (w !== goal && k < route.length - 2) {
      const a = Math.atan2(w.x - v.x, w.z - v.z);
      const off = w.side ?? 0;
      w = { x: w.x - Math.cos(a) * off, z: w.z + Math.sin(a) * off };
    }
    const err = wrapAngle(Math.atan2(w.x - v.x, w.z - v.z) - v.yaw);
    inp.mx = clamp(-err * 2, -1, 1);
    const nx = route[k + 1];
    const wd = dist(v.x, v.z, w.x, w.z);
    let want = w === goal ? Math.max(3, d * 0.8) : nx ? Math.min(20, 8 + wd * 0.4) : 18;
    if (/^Follow/.test(g.objective)) want = clamp((d - 14) * 0.6, 0, 24); else if (foe && !g.targets.length) want = 40;
    if (Math.abs(err) > 0.7) want = Math.min(want, 6);
    // With something fragile on board, slow down for whoever is in front, to no more than a nudge.
    if (g.meter) for (const o of g.vehicles) {
      const f = (o.x - v.x) * v.sin + (o.z - v.z) * v.cos - v.hz - o.hz;
      const side = Math.abs((o.z - v.z) * v.sin - (o.x - v.x) * v.cos) - v.hx - o.hx;
      if (o !== v && f > -o.hz && f < 4 + v.speed * 1.2 && side < 0.4) want = Math.min(want, Math.max(3, o.vx * v.sin + o.vz * v.cos + (f - 2) * 0.5));
    }
    inp.my = v.vf < want ? 0.8 : v.vf > want + (g.meter ? 1 : 2) ? -0.7 : 0;
    if (v.speed < 0.7) stuck += DT; else stuck = 0;
    if (stuck > 2) { back = 1.3; stuck = 0; way = -way; }
    // With the goal straight ahead, back away at an angle, or the same thing is in the way again.
    if (back > 0) { back -= DT; inp.my = -1; inp.mx = Math.abs(inp.mx) > 0.3 ? -inp.mx : way; }
  };
}

// Barend before an audience: he goes on until the objective says that it is enough, and then leaves. When silence is asked for, he leaves at once.
function perform(g, inp) {
  const p = g.player; const text = g.objective ?? ''; if (g.who !== 'B' || p.vehicle || g.waypoint || g.markers.length) return false; if (/or nothing/i.test(text)) { inp.my = 1; inp.yaw = p.gait < 0.5 ? Math.random() * 6 : Math.PI; return true; }
  if (!/hat|watching|walk away/i.test(text)) return false; if (/walk away/i.test(text)) { p.item = 0; return true; } if (g.show && g.show.stage !== 'act') return true; p.item = 4; if (!g.story.line) inp.attack = true; return true;
}

function craneBot(g, inp) {
  const c = g.crane, l = c.load ?? g.vehicles.find((v) => v.type === 'limo');
  const tx = c.load ? CRANE.x : l.x, tz = c.load ? 45 : l.z;
  const hx = c.x + c.sx, hz = c.z + c.sz;
  inp.mx = clamp((tx - hx) * 0.35 - c.vx * 0.7, -0.5, 0.5);
  inp.my = clamp(-(tz - hz) * 0.35 + c.vz * 0.7, -0.5, 0.5);
  const near = dist(tx, tz, hx, hz) < 1.4;
  if (!c.load) { if (near) inp.run = true; if (g.prompt?.key === 'E') inp.use = true; } else { if (c.hook < 10 && !near) inp.hand = true; if (dist(tx, tz, hx, hz) < 6) inp.use = true; }
}

// after: for what else should have happened; gets every collision that was reported.
export const playChapter = (i, after) => play(CHAPTERS[i], `chapter ${i + 1}, "${CHAPTERS[i].title}", can be finished`, i ? { chapter: i } : null, after);
// One of Barend's, in a save in which Sjaan has done so many of hers.
export const playTour = (i, chapter, after) => play(TOUR[i], `Barend's chapter ${i + 1}, "${TOUR[i].title}", can be finished after chapter ${chapter}`, { chapter, met: true, who: 'B', tour: i }, after);
// Whether the head of somebody who belongs to the scene, and is not on the way to their place, fills the picture of a scene: right before the camera, between it and what it looks at.
function headInFront(g) {
  const c = g.cutscene; const d = dist(c.x, c.z, c.tx, c.tz); const ux = (c.tx - c.x) / d; const uz = (c.tz - c.z) / d;
  return [...g.peds.filter((o) => o.name || (o.fan && (!o.show || dist(o.x, o.z, o.seat.x, o.seat.z) < 0.25))), g.player].find((o) => { const f = (o.x - c.x) * ux + (o.z - c.z) * uz; const side = Math.abs((o.x - c.x) * uz - (o.z - c.z) * ux); return f > 0.1 && f < Math.min(1.7, d - 0.6) && side < 0.3 + f * 0.3 && c.y + ((c.ty - c.y) * f) / d < o.y + 1.95; });
}
function play(ch, name, save, after) {
  test(name, () => {
    let result = null; const bangs = []; let game = null; let seen = null; let heard = null; const hidden = new Set(); // every objective that was shown and every line that was said, in order
    let why = '';
    const silent = new Set(); const all = Object.values(TAKES); const check = (text) => { if (!all.some((v) => text in v)) silent.add(text); }; // what nobody ever recorded
    for (let attempt = 0; attempt < 5 && result !== 'done'; attempt++) {
      result = null;
      const fx = new Proxy({}, { get: (_, k) => (k === 'done' ? () => { result = 'done'; } : k === 'bang' ? (h) => { bangs.push(h); } : k === 'failed' ? (r) => { result = 'failed'; why = r; } : k === 'say' ? (p, text) => { if (!TAKES[p.look.voice]?.[text]) silent.add(`${p.look.voice}: ${text}`); } : () => {}) });
      const g = new Game({ fx, save: save && { money: 0, ammo: { knaller: 0, pijl: 0 }, found: [], clock: 18, ...save } }); game = g;
      if (save) g.teleport(POI[ch.at].x + 1, POI[ch.at].z);
      const drive = bot(g); seen = []; heard = [];
      // The bot drives like a tourist, so an arrest must not hide a broken script.
      g.player.hurt = () => {};
      g.arrested = () => { g.player.arrest = 0; g.heat.clear(); };
      let t = 0;
      let mark = { x: 0, z: 0, t: 0 };
      for (; t < 600 && !result; t += DT) {
        const inp = idle();
        if (g.player.state === 'crane' && !g.cutscene) craneBot(g, inp); else drive(inp);
        if (g.heat.level > 0 && t % 45 < DT) g.heat.clear();
        g.step(DT, inp); if (g.objective && g.story.active && !seen.includes(g.objective)) seen.push(g.objective); if (g.story.line) { check(g.story.line.text); if (heard.at(-1) !== g.story.line.text) heard.push(g.story.line.text); }
        const head = ch.by === 'B' && g.cutscene && g.story.line && headInFront(g); if (head) hidden.add(`${g.story.line.text} (${(head === g.player ? 'himself' : head.name ?? 'audience')}, ${head.state})`);
        // Give up early when going nowhere, instead of idling to the time limit.
        if (dist(g.player.x, g.player.z, mark.x, mark.z) > 6 || g.cutscene || g.show?.saying) mark = { x: g.player.x, z: g.player.z, t };
        else if (t - mark.t > 50) { result = 'stuck'; why = 'no progress'; }
      }
      console.log(`  ${ch.title}, try ${attempt + 1}: ${result ?? 'timeout'} after ${t.toFixed(0)} s ${result === 'done' ? '' : `${why} | ${g.objective} | at ${g.player.x.toFixed(0)},${g.player.z.toFixed(0)}`}`);
    }
    assert.equal(result, 'done'); if (ch.by !== 'B') assert.deepEqual([...silent], []); const known = new Set(script().map((l) => l.text)); assert.deepEqual(heard.filter((t) => !known.has(t)), [], 'not on the list of lines to record'); assert.deepEqual([...hidden], [], 'somebody stands right before the camera'); after?.(bangs, game, seen, heard);
  });
}
