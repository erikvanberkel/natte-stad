// Keys, mouse, gamepad and fingers on a made-up page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Input, PRESSES } from '../src/input.js';
import { RIM } from '../src/touch.js';

// A page with no more than Input asks of it. fire(type, event) does what a browser would do.
function page() {
  const make = () => { const all = {}; return { all, addEventListener: (t, f) => (all[t] ??= []).push(f), fire: (t, e = {}) => { const ev = { type: t, preventDefault() { this.stopped = true; }, ...e }; for (const f of all[t] ?? []) f(ev); return ev; } }; };
  const win = make(); const canvas = make(); const doc = { pointerLockElement: null }; let asked = 0; canvas.requestPointerLock = () => { asked++; doc.pointerLockElement = canvas; };
  globalThis.addEventListener = win.addEventListener; globalThis.document = doc; const pads = [null]; Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => pads }, configurable: true });
  const input = new Input(canvas, { sens: 1, invert: false }); input.active = true;
  const at = (what) => ({ closest: (q) => (q === '[data-touch]' && what ? { dataset: { touch: what } } : null) });
  const finger = (type, id, x, y, what) => win.fire(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, target: at(what), isPrimary: id === 1 });
  return { win, canvas, doc, pads, input, finger, at, get asked() { return asked; } };
}
const DT = 1 / 60;

test('the keyboard works as it did', () => {
  const p = page(); for (const c of ['KeyW', 'KeyD', 'ShiftLeft', 'Space', 'KeyF', 'Digit3']) p.win.fire('keydown', { code: c }); let i = p.input.read(DT);
  assert.deepEqual([i.mx, i.my, i.run, i.jump, i.hand, i.enter, i.skip, i.item], [1, 1, true, true, true, true, true, 2]); assert.deepEqual([i.attack, i.aim, i.use, i.pause, i.lx, i.ly], [false, false, false, false, 0, 0]);
  i = p.input.read(DT); assert.deepEqual([i.mx, i.jump, i.hand, i.enter, i.item], [1, false, true, false, null]); p.win.fire('keyup', { code: 'KeyD' }); assert.equal(p.input.read(DT).mx, 0); assert.equal(p.input.touching, false);
});
test('the mouse works as it did: the first click catches it, then it looks, hits and aims', () => {
  const p = page(); p.canvas.fire('mousedown', { button: 0 }); assert.equal(p.asked, 1); assert.equal(p.input.read(DT).attack, false); p.win.fire('mousemove', { movementX: 100, movementY: 10 }); p.canvas.fire('mousedown', { button: 0 }); p.canvas.fire('mousedown', { button: 2 }); p.win.fire('wheel', { deltaY: 5 });
  const i = p.input.read(DT); assert.ok(Math.abs(i.lx - 0.23) < 1e-9 && Math.abs(i.ly - 0.023) < 1e-9); assert.deepEqual([i.attack, i.aim, i.item], [true, true, 'next']); p.win.fire('mouseup', { button: 2 }); assert.equal(p.input.read(DT).aim, false);
});
test('the first finger brings the touch controls, a key or the mouse sends them away', () => {
  const p = page(); assert.equal(p.input.touching, false); p.finger('pointerdown', 1, 500, 100); assert.equal(p.input.touching, true); p.win.fire('keydown', { code: 'KeyW' }); assert.equal(p.input.touching, false);
  p.finger('pointerdown', 2, 500, 100); assert.equal(p.input.touching, true); p.win.fire('pointerdown', { pointerType: 'mouse', target: p.at(null) }); assert.equal(p.input.touching, false);
});
test('so does a gamepad, but only when it is used', () => {
  const p = page(); p.finger('pointerdown', 1, 500, 100); const pad = { axes: [0.02, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })) }; p.pads[0] = pad; p.input.read(DT); assert.equal(p.input.touching, true); pad.axes[0] = 1; assert.equal(p.input.read(DT).mx, 1); assert.equal(p.input.touching, false);
});
test('a finger does not catch the mouse, and the browser is kept from acting on it while playing', () => {
  const p = page(); p.finger('pointerdown', 1, 300, 300); p.canvas.fire('mousedown', { button: 0 }); p.input.lock(); assert.equal(p.asked, 0); assert.equal(p.input.read(DT).attack, false);
  assert.equal(p.win.fire('touchstart', { cancelable: true, target: p.at(null) }).stopped, true); p.input.active = false; assert.notEqual(p.win.fire('touchstart', { cancelable: true, target: p.at(null) }).stopped, true, 'menus are left alone');
});
test('two thumbs walk and look, and buttons press', () => {
  const p = page(); p.input.mode = 'foot'; p.finger('pointerdown', 1, 100, 300, 'stick'); p.finger('pointermove', 1, 100, 300 - RIM, 'stick'); p.finger('pointerdown', 2, 600, 100); p.finger('pointermove', 2, 650, 100); p.finger('pointerdown', 3, 700, 300, 'jump');
  const i = p.input.read(DT); assert.ok(i.my > 0.99 && i.run && i.jump); assert.ok(i.lx > 0.15 && i.lx < 0.4, `${i.lx}`); assert.equal(i.ly, 0); p.finger('pointerup', 1, 100, 200, 'stick'); assert.equal(p.input.read(DT).my, 0);
});
test('looking with a finger follows the speed and direction in the settings', () => {
  const p = page(); const go = () => { p.finger('pointerdown', 1, 0, 0); p.finger('pointermove', 1, 10, 10); p.finger('pointerup', 1, 10, 10); return p.input.read(DT); }; const a = go(); p.input.opts.sens = 2; p.input.opts.invert = true; const b = go(); assert.ok(a.lx > 0.02 && a.ly > 0.02); assert.ok(Math.abs(b.lx - 2 * a.lx) < 1e-9 && Math.abs(b.ly + 2 * a.ly) < 1e-9);
});
test('a finger the phone takes away lets go without firing', () => {
  const p = page(); p.input.mode = 'foot'; p.input.touch.aims = true; p.finger('pointerdown', 1, 0, 0, 'attack'); assert.equal(p.input.read(DT).aim, true); p.finger('pointercancel', 1, 0, 0, 'attack'); const i = p.input.read(DT); assert.deepEqual([i.aim, i.attack], [false, false]);
});
test('fingers in a menu do nothing to the game, and leaving the page lets go of everything', () => {
  const p = page(); p.input.active = false; p.finger('pointerdown', 1, 0, 0, 'gas'); p.input.active = true; p.input.mode = 'car'; assert.equal(p.input.read(DT).my, 0); p.finger('pointerdown', 2, 0, 0, 'gas'); assert.equal(p.input.read(DT).my, 1); p.win.fire('blur'); assert.equal(p.input.read(DT).my, 0);
  p.finger('pointerdown', 3, 0, 0, 'gas'); p.input.rest(); assert.equal(p.input.read(DT).my, 0);
});
test('the thumb covers every pedal it lies on', () => {
  const p = page(); p.input.mode = 'car'; p.input.pedals = (x) => (x < 10 ? ['gas'] : x < 20 ? ['gas', 'hand'] : ['hand']); p.finger('pointerdown', 1, 5, 0, 'gas'); let i = p.input.read(DT); assert.deepEqual([i.my, i.hand], [1, false]); p.finger('pointermove', 1, 15, 0, 'gas'); i = p.input.read(DT); assert.deepEqual([i.my, i.hand], [1, true]);
  p.finger('pointerup', 1, 15, 0, 'gas'); p.finger('pointerdown', 2, 12, 0, 'hand'); i = p.input.read(DT); assert.deepEqual([i.my, i.hand], [1, true], 'at once, without sliding');
});
test('a thumb that lands between two buttons, or just beside one, still presses', () => {
  const p = page(); p.input.mode = 'car'; p.input.pedals = (x) => (x < 100 ? [] : x < 110 ? ['hand', 'gas'] : ['jump']); p.finger('pointerdown', 1, 105, 0); let i = p.input.read(DT); assert.deepEqual([i.my, i.hand, i.lx], [1, true, 0]); p.finger('pointerup', 1, 105, 0); p.input.mode = 'foot'; p.finger('pointerdown', 1, 115, 0); assert.equal(p.input.read(DT).jump, true); p.finger('pointerup', 1, 115, 0);
  p.finger('pointerdown', 1, 50, 0); p.finger('pointermove', 1, 60, 0); assert.ok(p.input.read(DT).lx > 0, 'and anywhere else it looks');
});
test('on a touch laptop, swiping with a key held down looks around', () => {
  const p = page(); p.win.fire('keydown', { code: 'KeyW' }); p.finger('pointerdown', 1, 500, 100); p.win.fire('keydown', { code: 'KeyW', repeat: true }); p.finger('pointermove', 1, 540, 100); const i = p.input.read(DT); assert.equal(i.my, 1); assert.ok(i.lx > 0); assert.equal(p.input.touching, true);
});
test('what fingers did while something else was in use is not done later', () => {
  const p = page(); p.finger('pointerdown', 1, 500, 100); p.finger('pointermove', 1, 900, 100); p.finger('pointerdown', 2, 0, 0, 'jump'); p.win.fire('keydown', { code: 'KeyW' }); p.input.read(DT); p.finger('pointerup', 1, 900, 100); p.finger('pointerup', 2, 0, 0);
  p.finger('pointerdown', 3, 500, 100); const i = p.input.read(DT); assert.deepEqual([i.lx, i.jump], [0, false]);
});
test('a pen on a computer is a mouse, on a tablet it is a finger', () => {
  const pen = (p, type, extra) => p.win.fire(type, { pointerId: 9, pointerType: 'pen', clientX: 500, clientY: 100, target: p.at(null), ...extra }); let p = page(); pen(p, 'pointerdown'); assert.equal(p.input.touching, false); assert.ok(!p.win.fire('touchstart', { cancelable: true }).stopped); p.canvas.fire('mousedown', { button: 0 }); assert.equal(p.asked, 1);
  p = page(); p.input.pens = true; pen(p, 'pointerdown'); assert.equal(p.input.touching, true); assert.ok(p.win.fire('touchstart', { cancelable: true }).stopped); pen(p, 'pointermove', { clientX: 540 }); assert.ok(p.input.read(DT).lx > 0);
});
test('T, up on the d-pad and the button on the glass each go to the other one, once per press', () => {
  const p = page(); p.win.fire('keydown', { code: 'KeyT' }); assert.equal(p.input.read(DT).swap, true); assert.equal(p.input.read(DT).swap, false, 'while the key is still down');
  const pad = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })) }; p.pads[0] = pad; assert.equal(p.input.read(DT).swap, false); pad.buttons[12] = { pressed: true, value: 1 }; assert.equal(p.input.read(DT).swap, true); assert.equal(p.input.read(DT).swap, false); p.pads[0] = null;
  p.input.mode = 'foot'; p.finger('pointerdown', 1, 0, 0, 'swap'); assert.equal(p.input.read(DT).swap, true); assert.equal(p.input.read(DT).swap, false);
});
test('a press is kept for the next step of the game when a picture has none, and counts for one step only', () => {
  const p = page(); const i = p.input.read(DT); for (const k of PRESSES) assert.equal(i[k], false, `${k} is no press`); assert.ok(PRESSES.includes('swap')); const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'); assert.equal(main.split('PRESSES').length - 1, 3, 'once to import it, once to keep them and once to let go');
});
test('the fifth key takes the fifth thing', () => { const p = page(); p.win.fire('keydown', { code: 'Digit5' }); assert.equal(p.input.read(DT).item, 4); });
