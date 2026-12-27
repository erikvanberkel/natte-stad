// Fingers on the glass, turned into the same controls as keys and a gamepad. Plain numbers and names, so it can be tested without a page.
import { clamp } from './core/util.js';
import { ITEMS } from './sim/game.js';
import { whyNot } from './sim/duo.js';

export const RIM = 52; // how far the stick goes, in the page's pixels
const SLACK = 1.35; // so many times that far, and the stick comes along with the thumb
const PEDALS = new Set(['gas', 'brake', 'hand', 'up', 'down']); // held, and a thumb may slide from one onto the next
const HELD = new Set([...PEDALS, 'horn']);
const AGAINST = { gas: 'brake', brake: 'gas', up: 'down', down: 'up' };
const past = (v, dead, full) => Math.sign(v) * clamp((Math.abs(v) - dead) / (full - dead), 0, 1) || 0;

// What the fingers are working at the moment.
export const modeOf = (p) => (p.state === 'crane' || p.state === 'lift' ? p.state : !p.vehicle ? 'foot' : p.vehicle.spec.bike ? 'bike' : 'car');
// Which buttons there are. hit: what the one for her hands is called, or null; siren: there is one; ride: there is something to get into that the prompt says nothing about; swap: you can go to the other one.
export function pads(g) {
  const p = g.player; const mode = modeOf(p); const { id } = ITEMS[p.item]; const foot = mode === 'foot'; const has = g.has(p.item);
  const hit = id === 'knaller' && has ? 'throw' : !foot ? null : id === 'pijl' && has ? (p.brolly ? 'fire' : 'aim') : id === 'mic' ? 'joke' : 'hit';
  return { mode, hit: mode === 'crane' || mode === 'lift' ? null : hit, siren: !!p.vehicle?.spec.police, ride: foot && !!g.ride && g.prompt?.key !== 'F', swap: foot && !whyNot(g) };
}

export class Touch {
  // aims: whether her hands hold something to aim with; whoever knows the game keeps that up to date.
  constructor() { this.fingers = new Map(); this.hits = new Set(); this.dx = this.dy = 0; this.aims = false; this.fast = false; }
  // what: the stick, a button, or nothing: the open view.
  down(id, x, y, what = null) {
    const f = { what, x, y, x0: x, y0: y, held: new Set(HELD.has(what) ? [what] : []), aims: what === 'attack' && this.aims }; this.fingers.set(id, f);
    this.hits.add('tap'); if (what && what !== 'stick' && !HELD.has(what) && !f.aims) this.hits.add(what);
  }
  move(id, x, y) {
    const f = this.fingers.get(id); if (!f) return; if (!f.what || f.aims) { this.dx += x - f.x; this.dy += y - f.y; } f.x = x; f.y = y; if (f.what !== 'stick') return;
    const dx = x - f.x0; const dy = y - f.y0; const k = 1 - (RIM * SLACK) / Math.hypot(dx, dy); if (k > 0) { f.x0 += dx * k; f.y0 += dy * k; }
  }
  // Which pedals a finger covers now, the nearest first: that one wins from one that works against it. It keeps the last ones when it slides off them all.
  over(id, names) { const f = this.fingers.get(id); if (!f || !PEDALS.has(f.what)) return; const on = names.filter((n, i) => PEDALS.has(n) && !names.slice(0, i).includes(AGAINST[n])); if (on.length) f.held = new Set(on); }
  // lost: the phone took the finger away, which is not letting go.
  up(id, lost = false) { const f = this.fingers.get(id); this.fingers.delete(id); if (f?.aims && !lost) this.hits.add('loose'); }
  clear() { this.fingers.clear(); this.hits.clear(); this.dx = this.dy = 0; this.fast = false; }
  held(what) { for (const f of this.fingers.values()) if (f.held.has(what)) return true; return false; }
  pressed(what) { for (const f of this.fingers.values()) if (f.held.has(what) || (f.what === what && !PEDALS.has(what))) return true; return false; }
  // Where the stick is, or null when no thumb is on it.
  get stick() { for (const f of this.fingers.values()) if (f.what === 'stick') return f; return null; }
  read(mode) {
    const f = this.stick; const x = f ? (f.x - f.x0) / RIM : 0; const y = f ? (f.y0 - f.y) / RIM : 0; const far = Math.hypot(x, y); this.fast = far > (this.fast ? 0.82 : 0.96);
    const on = (n) => this.held(n); const hit = (n) => this.hits.has(n); let mx = 0; let my = 0; let run = false; let hand = false;
    if (mode === 'car' || mode === 'bike') {
      mx = past(x, 0.08, 1); my = (on('gas') ? 1 : 0) - (on('brake') ? 1 : 0); hand = on('hand');
      if (mode === 'bike') { if (!on('gas') && !on('brake')) my = past(y, 0.3, 0.9); run = this.fast && y > 0.6; }
    } else { const l = clamp((far - 0.12) / 0.6, 0, 1) / (far || 1); mx = x * l; my = y * l; if (mode === 'crane') { hand = on('up'); run = on('down'); } else run = this.fast; }
    const loose = hit('loose'); let aim = loose; for (const q of this.fingers.values()) aim ||= q.aims;
    const i = { mx, my, run, hand, aim, attack: hit('attack') || loose, jump: hit('jump'), enter: hit('enter'), use: hit('use'), brolly: hit('brolly'), swap: hit('swap'), radio: hit('radio'), pause: hit('pause'), skip: hit('tap'), horn: on('horn'), item: hit('next') ? 'next' : null, dx: this.dx, dy: this.dy };
    this.hits.clear(); this.dx = this.dy = 0; return i;
  }
}
