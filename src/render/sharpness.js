// How sharp the 3D picture is on a phone or tablet: a step less when pictures come too slowly, and back again if that turns out not to help, or not to be needed any more.
const STEPS = [1, 0.84, 0.7, 0.58]; // of the usual width and height
const SLOW = 1 / 43; // seconds for a picture
const LOOK = 2; // seconds of pictures before it decides
const AGAIN = 90; // seconds before it tries again what did not work, and twice as long after every time

export class Sharpness {
  constructor() { this.at = 0; this.base = null; this.hold = this.calm = 0; this.again = AGAIN; this.dared = false; this.rest(3); }
  get k() { return STEPS[this.at]; }
  // Begins to count again: after a pause, or something else that takes time once.
  rest(wait = 1) { this.wait = wait; this.time = this.n = 0; }
  // Another picture came, after dt seconds. True when the sharpness has changed.
  see(dt) {
    if (this.hold > 0) { this.hold -= dt; return false; } if (this.wait > 0) { this.wait -= dt; return false; }
    this.time += dt; this.n++; if (this.time < LOOK) return false; const each = this.time / this.n; this.rest(0.5); if (each < SLOW) {
      this.base = null; this.calm += LOOK; if (!this.at || this.calm < this.again) return false;
      this.calm = 0; this.dared = true; this.at--; return true; // it has gone well for so long that a step sharper may do as well
    }
    this.calm = 0; if (this.dared) { this.dared = false; this.again *= 2; }
    if (this.at < STEPS.length - 1) { this.base ??= { at: this.at, each }; this.at++; return true; }
    // Every step tried, without any gain: something else is slow, or the phone saves its battery and shows fewer pictures. Not judged sooner: many screens show a picture either in time or twice as late.
    const { base } = this; this.base = null; if (!base || each <= base.each * 0.93) return false;
    this.at = base.at; this.hold = this.again; this.again *= 2; return true;
  }
}

// Dots of the screen for every pixel of the page, on a phone or tablet: they have very fine ones, and small screens. Each picture level has a number of dots that suits it.
const DOTS = { low: 7.5e5, medium: 1e6, high: 1.4e6 };
export const ratioFor = (level, w, h, most) => Math.min(most, Math.sqrt((DOTS[level] ?? DOTS.high) / (w * h)));
