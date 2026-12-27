// Boot, menus and the frame loop.
import { Game } from './sim/game.js';
import { View } from './render/view.js';
import { UI } from './ui.js';
import { Input } from './input.js';
import { Audio, STATIONS } from './audio/index.js';
import { CHAPTERS } from './sim/missions.js';
import { DUO } from './sim/duo.js';
import { Blend } from './core/blend.js';
import { elapsed } from './core/util.js';
import { deviceOf, facts, firstQuality } from './device.js';
import { pads } from './touch.js';
import { Sharpness } from './render/sharpness.js';

const $ = (id) => document.getElementById(id);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: play on without saving */ } } };
const device = deviceOf(facts()); const handheld = device !== 'computer';
const opts = { vol: 0.8, music: 0.6, sens: 1, invert: false, quality: firstQuality(device), ...store.get('nattestad.opts', {}) };
const query = new URLSearchParams(location.search);
if (query.has('q')) opts.quality = query.get('q');
if (handheld) {
  document.body.classList.add('handheld', 'touch');
  if (location.protocol.startsWith('http')) document.head.append(Object.assign(document.createElement('link'), { rel: 'manifest', href: 'manifest.webmanifest' })); // for the home screen; a page opened from disk may not have one
}

const audio = new Audio();
audio.vol = { master: opts.vol, music: opts.music };
let game; let view; let ui; let input;
let state = 'title'; let from = 'title'; let last = 0; let acc = 0;

const fx = {
  sound: (n, x, z, v, y) => audio.play(n, x === undefined ? null : { x, y, z }, v), bang: (hit) => audio.bang(hit), burst: (...a) => view?.particles.burst(...a), shake: (n) => { if (view) view.shake = Math.min(1, view.shake + n); }, hurt: (n) => { if (view) view.hurt = Math.min(1, view.hurt + n / 30); if (n > 0.5) audio.play('hit'); }, // a jet of water wears you down without blows
  say: (p, t) => { ui?.say(p, t); audio.mumble(p, t); }, toast: (t, k) => ui?.toast(t, k), title: (t, s) => ui?.chapter(t, s), moved: () => { audio.moved(); if (view) view.cut = true; },
  done: (t, pay) => { ui.banner('Job done', `${t} · €${pay}`, true); audio.play('win'); }, failed: (why) => { if (!game.player.out) ui.banner('Botched', why); audio.play('lose'); setTimeout(() => { if (state === 'play' && game.story.failed) ui.toast('Pause (P) to retry the chapter', 'long'); }, 3000); },
  out: (k) => { ui.banner(k === 'ko' ? 'Soaked' : 'Nicked', k === 'ko' ? `${DUO[game.who].name} is taking a short lie-down` : 'You will need to fill in form 27b'); }, save: () => store.set('nattestad.save', game.save()), credits: () => setTimeout(() => { ui.section('credits'); state = 'pause'; input.active = false; document.exitPointerLock?.(); }, 3500),
};

// The start, in steps: each yields how far it is, what comes next, and sometimes what to wait for.
function* boot() {
  const v = new View($('view'), opts.quality, handheld); // its first shaders are translated while the city is drawn up
  // A graphics card that drops out for a moment forgets everything that was painted on it: wait, and begin again where the story was, but not over and over.
  $('view').addEventListener('webglcontextlost', () => { if (state === 'play') pause(); ui?.toast('The graphics card has dropped out. If the picture stays away, load this page again.', 'long'); });
  $('view').addEventListener('webglcontextrestored', () => { if (state !== 'title') fx.save(); if (Date.now() - store.get('nattestad.again', 0) > 60000) { store.set('nattestad.again', Date.now()); location.reload(); } });
  yield [0.02, 'Filling the river']; game = new Game({ fx, save: store.get('nattestad.save', null) });
  game.story.intro = false;
  yield* v.build(game); view = v; view.mouth = (p) => audio.mouth(p); ui = new UI(game); input = new Input($('view'), opts); input.touching = ui.touching = input.pens = handheld; input.pedals = (x, y) => ui.pedals(x, y);
  while (audio.prepare(50) && !audio.ready('rain')); // the slow ones, while the loading screen is up and the graphics card is busy
  $('bContinue').hidden = !store.get('nattestad.save', null); if (!$('bContinue').hidden) $('bNew').textContent = 'New game';
  const turned = () => { view.resize(); if (handheld && upright() && state === 'play') pause(); }; addEventListener('resize', () => { turned(); if (handheld) setTimeout(turned, 400); }); view.resize(); ui.section('title'); $('load').classList.add('gone'); requestAnimationFrame(frame);
  if (query.has('debug')) window.NS = { game, view, ui, input, audio, opts, act, get state() { return state; } };
}
// A fresh story reuses the same city, so there is nothing to reload.
function reset(save) { game.restart(save); fx.moved(); view.lights.city = game.city; }
const upright = () => innerHeight > innerWidth;
// On a phone the game takes the whole screen where a page can ask for that. Not on an iPad: a finger that moves down would leave it again.
function fill() { if (handheld && !('standalone' in navigator) && !document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.then(() => screen.orientation?.lock?.('landscape'))?.catch(() => {}); }
let awake = null; // keeps the screen from going dark in a long scene
function wake(on) { if (!on) { awake?.then((l) => l?.release()).catch(() => {}); awake = null; } else if (handheld) awake ??= navigator.wakeLock?.request('screen').catch(() => null) ?? null; }
function play() { fill(); wake(true); sharp?.rest(); state = 'play'; view.mode = 'play'; input.active = true; input.rest(); ui.section(null); audio.start(); input.lock(); last = performance.now(); }
function pause(id = 'pause') { wake(false); state = 'pause'; input.active = false; input.rest(); ui.drawMap(); ui.section(id); document.exitPointerLock?.(); audio.play('ui'); }

function act(what) {
  if (what === 'turn') { fill(); return; }
  if (!input) return; // the keyboard finds the buttons behind the loading screen too
  audio.start(); audio.play('ui');
  if (what === 'new') { store.set('nattestad.save', null); reset(null); play(); } else if (what === 'continue') { reset(store.get('nattestad.save', null)); play(); } else if (what === 'resume') play();
  else if (what === 'retry') { const ch = game.story.failed?.ch ?? game.story.active; if (ch) { game.story.abort('Taking it from the top.'); $('big').hidden = true; game.heat.clear(); game.police.heli = null; const p = game.player; p.out = null; p.down = 0; p.hp = 100; const at = game.city.poi[ch.at ?? 'snackbar']; game.teleport(at.x + 0.5, at.z, at.yaw); if (ch === CHAPTERS[0]) game.ownCar(); game.story.start(ch); } play(); } else if (what === 'quit') { fx.save(); location.reload(); } else if (what === 'controls' || what === 'settings') { from = document.querySelector('#menu section:not([hidden])')?.id ?? 'title'; ui.section(what); } else if (what === 'back') ui.section(from);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b) act(b.dataset.do); });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && state === 'play' && !query.has('debug')) pause(); });
document.addEventListener('fullscreenchange', () => { if (handheld && !document.fullscreenElement && state === 'play') pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pause(); if (document.hidden) audio.sleep(); else audio.wake(); });
addEventListener('keydown', (e) => { if (state === 'pause' && (e.code === 'KeyP' || e.code === 'KeyM') && !$('pause').hidden) { e.stopImmediatePropagation(); if (!e.repeat) play(); } else if (state !== 'play' && (e.code === 'ArrowDown' || e.code === 'ArrowUp')) { const b = [...document.querySelectorAll('#menu section:not([hidden]) button:not([hidden])')]; const i = b.indexOf(document.activeElement); b[(i + (e.code === 'ArrowDown' ? 1 : b.length - 1)) % b.length]?.focus(); } });
function settings() {
  const bind = (id, k, prop = 'value', num = true) => { const e = $(id); e[prop] = opts[k]; e.addEventListener('input', () => { opts[k] = num ? Number(e.value) : e[prop]; store.set('nattestad.opts', opts); audio.setVolume(opts.vol, opts.music); if (k === 'quality') $('sNote').hidden = false; }); };
  bind('sVol', 'vol'); bind('sMus', 'music'); bind('sSens', 'sens'); bind('sInv', 'invert', 'checked', false); bind('sQ', 'quality', 'value', false);
}

const sharp = handheld ? new Sharpness() : null;
const STEP = 1 / 60; const blend = new Blend(); let slow = 0; let warned = false;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = elapsed(now, last); last = now;
  if (state === 'play') {
    const pad = pads(game); input.mode = pad.mode; input.touch.aims = pad.hit === 'aim'; const i = input.read(dt); ui.fingers(input, pad);
    if (i.pause) { pause(); return; }
    if (i.radio && game.player.vehicle && !game.player.vehicle.spec.bike) { audio.station = (audio.station + 1) % STATIONS.length; ui.toast(`${STATIONS[audio.station].name}: ${STATIONS[audio.station].line}`); }
    if (!game.cutscene) view.turn(i.lx * (game.player.aiming ? 0.55 : 1), i.ly * (game.player.aiming ? 0.55 : 1));
    i.yaw = view.yaw; if (i.aim || i.attack || frame.held?.attack) i.aimDir = view.aimFor();
    acc = Math.min(acc + dt, 0.1); let first = true;
    // One-shot presses go to the first step only; steps may be zero on fast displays.
    if (acc < STEP) { for (const k of ['jump', 'enter', 'use', 'attack', 'brolly', 'skip']) if (i[k]) (frame.held ??= {})[k] = true; if (i.item !== null) (frame.held ??= {}).item = i.item; } else if (frame.held) { Object.assign(i, frame.held); frame.held = null; }
    while (acc >= STEP) { blend.capture(game); game.step(STEP, first ? i : { ...i, jump: false, enter: false, use: false, attack: false, brolly: false, skip: false, item: null }); first = false; acc -= STEP; }
    blend.apply(game, acc / STEP); view.update(dt, i);
    // Offer a lighter picture instead of stuttering on quietly.
    if (sharp?.see(dt)) view.sharpen(sharp.k);
    slow = dt > 0.034 ? slow + dt : Math.max(0, slow - dt * 2); if (slow > 6 && !warned && opts.quality !== 'low') { warned = true; ui.toast('Running slowly? Settings has a lighter picture option.', 'long'); }
  } else if (state === 'pause' && input.read(dt).pause) play(); // Start on the gamepad; the keyboard is not listened to now
  else if (state === 'title') { game.time += dt; for (const t of game.trams) t.update(dt, game); view.update(dt, {}); }
  gauge?.(dt);
  audio.update(game, view, state === 'play', dt); ui.update(dt, view, audio, state === 'play'); blend.restore();
  if (state !== 'pause') view.render();
}
settings();
// ?fps in the address: a line with how fast it goes, for a phone, which has no console to look in.
let gauge = null;
if (query.has('fps')) {
  const e = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'fps' })); const told = () => { const { failed } = view; const gl = view.r.getContext(); return failed.length ? `, room ${gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS)}/${gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)}/${gl.getParameter(gl.MAX_VARYING_VECTORS)}, ${failed.length} SHADERS FAILED: ${failed[0]}` : ''; }; let n = 0; let t = 0; let most = 0;
  gauge = (dt) => { n++; t += dt; most = Math.max(most, dt); if (t < 1) return; const c = view.r.domElement; const s = view.post.scene; e.textContent = `${device} ${opts.quality} ${(n / t).toFixed(0)} fps, slowest ${(most * 1000).toFixed(0)} ms, 3D ${s.width}x${s.height} on ${c.width}x${c.height}, ${view.r.info.render.calls} draws, ${view.r.info.memory.geometries} shapes, sound ${audio.c?.state ?? 'none'}${told()}`; n = t = most = 0; };
}
const shown = () => new Promise((ok) => { requestAnimationFrame(() => setTimeout(ok)); setTimeout(ok, 150); }); // on the screen, that is; a tab in the background never gets there
(async () => {
  try { for (const [at, line, wait] of boot()) { $('load').style.setProperty('--at', at); $('load').firstElementChild.textContent = line; await shown(); await wait; } } catch (e) { console.error(e); if (query.has('fps')) { $('load').textContent = String(e?.stack ?? e); return; } $('load').textContent = 'This browser could not start the 3D view. Try a recent Chrome, Edge or Firefox with hardware acceleration on.'; }
})();
