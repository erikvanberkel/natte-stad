// Sparing with memory: what the graphics card has, the page does not need as well. A phone has one memory for both, and closes a page that takes too much of it.
import * as THREE from 'three';

function gone() { this.array = null; }
// Lets go of the shapes in root as soon as each is on the graphics card. What changes while playing says so (setUsage), and stays.
export function release(root) {
  root.traverse(({ geometry: g }) => {
    if (!g?.attributes.position) return; if (!g.boundingSphere && g.attributes.position.array) g.computeBoundingSphere(); // three.js would want to do that later, from numbers that are gone
    for (const a of [...Object.values(g.attributes), g.index]) if (a?.isBufferAttribute && !a.isInstancedBufferAttribute && a.usage === THREE.StaticDrawUsage) a.onUpload(gone);
  });
}
// The same for the drawing or the numbers a picture was made from. Not for one that is painted again.
export function spend(t) {
  t.onUpdate = () => { const i = t.image; if (i.getContext) i.width = i.height = 0; else i.data = null; t.onUpdate = null; }; return t;
}

// Whether there is room for the large pictures. q: the picture level; small: a phone or a tablet.
export const rich = (q) => q.detail > 0.5 && !q.small;
// Sheets full of drawings. k: how large they are, in parts of their full width and height; phones and tablets take half.
export const SHEET = { k: 1 };
// A sheet to draw on as if it were w by h pixels: the canvas and its pen.
export function sheet(w, h) { const { k } = SHEET; const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const pen = c.getContext('2d'); if (k !== 1) pen.scale(k, k); return [c, pen]; }
