// Keyboard, mouse, gamepad and fingers folded into one input object per frame.
import { clamp } from './core/util.js';
import { Touch } from './touch.js';

// A stick outside its dead zone, starting from zero there and reaching 1 just before the rim.
export const stick = (v) => Math.sign(v) * clamp((Math.abs(v) - 0.16) / 0.8, 0, 1) || 0;

// What counts once per press, and not for as long as something is held down.
export const PRESSES = ['jump', 'enter', 'use', 'attack', 'brolly', 'skip', 'swap'];

export class Input {
  constructor(canvas, opts) {
    this.canvas = canvas; this.opts = opts; this.keys = new Set(); this.hits = new Set(); this.dx = 0; this.dy = 0; this.buttons = 0; this.wheel = 0; this.pad = {}; this.active = false;
    this.touch = new Touch(); this.touching = false; this.mode = 'foot'; this.pedals = () => []; this.pens = false; // touching: fingers were the last thing used; pedals(x, y): which buttons a thumb there covers, the nearest first; pens: a pen is a finger, and not a mouse
    addEventListener('keydown', (e) => { if (!e.repeat) this.touching = false; if (!this.active) return; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (!e.repeat) this.hits.add(e.code); this.keys.add(e.code); });
    addEventListener('keyup', (e) => this.keys.delete(e.code)); addEventListener('blur', () => { this.keys.clear(); this.buttons = 0; this.touch.clear(); });
    addEventListener('mousemove', (e) => { if (this.locked) { this.dx += clamp(e.movementX, -200, 200); this.dy += clamp(e.movementY, -200, 200); } });
    canvas.addEventListener('mousedown', (e) => { if (!this.active || this.touching) return; if (!this.locked) { this.lock(); return; } this.buttons |= 1 << e.button; this.hits.add('m' + e.button); });
    addEventListener('mouseup', (e) => { this.buttons &= ~(1 << e.button); }); canvas.addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('wheel', (e) => { if (this.active) this.wheel += Math.sign(e.deltaY); }, { passive: true });
    const { touch } = this; const cover = (e) => touch.over(e.pointerId, this.pedals(e.clientX, e.clientY));
    addEventListener('pointerdown', (e) => { this.touching = e.pointerType === 'touch' || (this.pens && e.pointerType === 'pen'); if (!this.active || !this.touching) return; const { clientX: x, clientY: y } = e; touch.down(e.pointerId, x, y, e.target.closest?.('[data-touch]')?.dataset.touch || this.pedals(x, y)[0] || null); cover(e); }); // a near miss counts
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') return; touch.move(e.pointerId, e.clientX, e.clientY); cover(e); });
    addEventListener('pointerup', (e) => touch.up(e.pointerId)); addEventListener('pointercancel', (e) => touch.up(e.pointerId, true));
    addEventListener('touchstart', (e) => { if (this.active && this.touching && e.cancelable) e.preventDefault(); }, { passive: false }); // no zooming, no going back a page from the edge, and no made-up mouse
  }
  get driving() { return this.mode === 'car' || this.mode === 'bike'; }
  // Lets go of everything.
  rest() { this.keys.clear(); this.hits.clear(); this.buttons = 0; this.touch.clear(); }
  get locked() { return document.pointerLockElement === this.canvas; }
  lock() { if (this.touching) return; try { this.canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* the browser said no; keyboard still works */ } }
  read(dt) {
    const k = (c) => this.keys.has(c); const h = (c) => this.hits.has(c); const o = this.opts; const s = 0.0023 * o.sens;
    const i = {
      mx: (k('KeyD') || k('ArrowRight') ? 1 : 0) - (k('KeyA') || k('ArrowLeft') ? 1 : 0), my: (k('KeyW') || k('ArrowUp') ? 1 : 0) - (k('KeyS') || k('ArrowDown') ? 1 : 0),
      run: k('ShiftLeft') || k('ShiftRight'), jump: h('Space'), hand: k('Space'), enter: h('KeyF') || h('Enter'), use: h('KeyE'), attack: h('m0'), aim: !!(this.buttons & 4), brolly: h('KeyU'), swap: h('KeyT'), horn: k('KeyH'), radio: h('KeyR'), pause: h('KeyP') || h('Escape') || h('KeyM'), behind: k('KeyQ'),
      skip: h('Space') || h('KeyE') || h('Enter') || h('m0'), item: null, lx: this.dx * s, ly: this.dy * s * (o.invert ? -1 : 1),
    };
    ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].forEach((c, n) => { if (h(c)) i.item = n; }); if (this.wheel) i.item = this.wheel > 0 ? 'next' : 'prev';
    const p = navigator.getGamepads?.()[0];
    if (p) {
      const b = (n) => !!p.buttons[n]?.pressed; const e = (n) => b(n) && !this.pad[n]; const ax = (n) => stick(p.axes[n] ?? 0); const car = this.driving; const rt = p.buttons[7]?.value ?? 0; const lt = p.buttons[6]?.value ?? 0;
      if (ax(0)) i.mx = ax(0); if (car) { if (rt > 0.05 || lt > 0.05) i.my = rt - lt; } else { if (ax(1)) i.my = -ax(1); i.attack ||= rt > 0.5 && !this.pad.rt; i.aim ||= lt > 0.4; this.pad.rt = rt > 0.5; }
      i.lx += ax(2) * dt * 2.9 * o.sens; i.ly += ax(3) * dt * 1.9 * o.sens * (o.invert ? -1 : 1); i.run ||= car ? b(1) : b(10) || b(1); i.jump ||= e(0); i.hand ||= b(0) || b(5); i.enter ||= e(3); i.use ||= e(2); i.brolly ||= e(13); i.swap ||= e(12); i.horn ||= b(11); i.radio ||= e(15); i.pause ||= e(9); i.skip ||= e(0) || e(2); if (e(4)) i.item = 'prev'; if (!car && e(5)) i.item = 'next';
      if (p.buttons.some((q) => q.pressed) || [0, 1, 2, 3].some(ax)) this.touching = false; p.buttons.forEach((q, n) => { this.pad[n] = q.pressed; });
    }
    const { mx, my, dx, dy, item, ...t } = this.touch.read(this.mode); // also when something else is in use: nothing is kept for later
    if (this.touching) {
      const f = 0.005 * o.sens; if (mx) i.mx = mx; if (my) i.my = my; for (const n in t) i[n] ||= t[n]; i.item ??= item; i.lx += dx * f; i.ly += dy * f * (o.invert ? -1 : 1);
    }
    this.hits.clear(); this.dx = this.dy = this.wheel = 0; return i;
  }
}
