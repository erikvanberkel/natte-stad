// The cars: how each is shaped, and what is on it.
import * as THREE from 'three';
import { Skin, steps } from './carskin.js';
import { smooth } from '../core/util.js';
import { K } from './paint.js';
import { art } from './carart.js';
import { SKIN, body } from './carbody.js';
import { CHROME, PAINT, PLASTIC, STEEL, badge, cabin, driver, lightBar, mirrors, plate, sticker } from './fittings.js';
import { wheel } from './wheels.js';
import { SEATS } from './seats.js';

// Per line: z at the nose, where it is full width, where the tail begins, and at the tail; half width in front, middle, back;
// how square the nose and tail are seen from above; height at US; and how round the bend is in front, at the side and behind.
const CARS = {
  hatch: {
    w: 1.72, l: 3.7, h: 1.5, arch: 0.375, deck: 4, bow: [0.05, 0, 0], glass: [0.03, 0.028, 0.02], g: [[0, 0.7, 1, 1.24, 1.44, 2, 2.4, 3], [0, 0.4, 0.58, 0.69, 1.01, 1.92, 2.42, 3]],
    lines: [
      [[1.73, , , -1.72], [0.795, 0.75, 0.79], [3.5, 4], [0.205, 0.195, 0.19, 0.185, 0.195, 0.29, 0.33], [0.03, 0.02, 0.03]],
      [[1.8, , , -1.81], [0.835, 0.79, 0.83], [3.8, 4.5], [0.28, 0.275, 0.27, 0.265, 0.275, 0.37, 0.41], [0.04, 0.02, 0.03]],
      [[1.85, , , -1.85], [0.85, 0.84, 0.85], [3.6, 4.5], [0.46, 0.47, 0.49, 0.49, 0.57, 0.58, 0.56], [0.1, 0.04, 0.05]],
      [[1.765, , , -1.8], [0.838, 0.83, 0.842], [3, 4.2], [0.7, 0.7, 0.765, 0.8, 0.855, 0.87, 0.8], [0.05, 0.03, 0.03]],
      [[1.66, , , -1.775], [0.775, 0.775, 0.78], [2.8, 4], [0.765, 0.765, 0.845, 0.905, 0.955, 0.975, 0.975], [0.05, 0.03, 0.02]],
      [[0.95, 0.17, -1.22, -1.765], [0.765, 0.768, 0.765], [3, 4.5], [0.95, 0.945, 0.93, 0.925, 0.965, 0.985, 0.99], [0.01, 0.01, 0.01]],
      [[0.22, -0.07, -1.25, -1.56], [0.6, 0.6, 0.585], [3.2, 4.5], [1.42, 1.415, 1.405, 1.4, 1.405, 1.405, 1.41], [0.04, 0.05, 0.04]],
      [[0, -0.2, -1.1, -1.36], [0.47, 0.475, 0.46], [3, 4], [1.465, 1.465, 1.46, 1.46, 1.465, 1.46, 1.455], [0.2, 0.2, 0.2]],
      [[-0.3, -0.4, -0.9, -1], [0, 0, 0], [3, 3], [1.495, 1.495, 1.497, 1.5, 1.49, 1.48, 1.48], [0, 0, 0]],
    ],
    parts: {
      posts: [1.24, 2.4], bposts: [[-0.5, -0.12]],
      // In (u, height), from the middle of the nose or tail round the corner.
      face: {
        lamp: [[[0.27, 0.59], [0.58, 0.61], [0.72, 0.735], [0.36, 0.72]], 0.045], tail: [[[2.38, 0.62], [2.62, 0.6], [2.63, 0.95], [2.42, 0.93]], 0.06],
        grille: [[[-1, 0.605], [0.22, 0.605], [0.25, 0.65], [-1, 0.65]], 0.02], intake: [[[-1, 0.26], [0.4, 0.26], [0.47, 0.36], [0.36, 0.46], [-1, 0.46]], 0.04], fog: [[[0.52, 0.3], [0.63, 0.3], [0.64, 0.42], [0.54, 0.42]], 0.03], skirt: [[[-1, 0.1], [4, 0.1], [4, 0.265], [-1, 0.265]], 0.01], band: [[[2.5, 0.1], [4, 0.1], [4, 0.47], [2.6, 0.47]], 0.04], recess: [[[2.76, 0.6], [4, 0.6], [4, 0.785], [2.78, 0.785]], 0.03],
      },
      // Shut lines: doors in (z, y), bonnet in (x, z), tailgate in (x, y), bumpers in (u, y).
      clear: [[[2.3, 0.69], [2.8, 0.69], [2.8, 0.785], [2.3, 0.785]], 0.01],
      doors: [[[[0.6, 0.27], [0.64, 0.5], [0.63, 0.8], [0.585, 0.93], [0.06, 1.425], [-0.53, 1.43], [-0.545, 0.93], [-0.6, 0.6], [-0.6, 0.27]], 0.06]],
      bonnet: [[-1, 1.75], [0.32, 1.74], [0.5, 1.66], [0.66, 1.35], [0.705, 0.72], [0.72, 0.5], [-1, 0.5]],
      gate: [[-1, 0.545], [0.5, 0.545], [0.6, 0.77], [0.64, 0.99], [0.52, 1.6], [-1, 1.6]],
      bumper: [[[-1, 0], [0.67, 0], [0.67, 0.6], [-1, 0.6]], [[2.34, 0], [4, 0], [4, 0.545], [2.34, 0.545]]],
    },
    wheels: { look: 'seven', rim: 0.67 }, cabin: { rows: [-0.98] },
    trim: { lamps: [[0.52, 0.67, 0.043], [0.39, 0.655, 0.03]], fogs: [[0.58, 0.36, 0.028]], drl: [[0.31, 0.607], [0.58, 0.627]], tails: [[[2.44, 0.895], [2.6, 0.905]], [[2.44, 0.83], [2.6, 0.835]], [[2.43, 0.655], [2.6, 0.64]]], slats: [[0.627, 0.2], [0.33, 0.4], [0.39, 0.4]], mirror: [0.8, 0.98, 0.56], handles: [[-0.42, 0.8]], plates: [0.42, 0.69], badge: ['tuffer', 0.7, 0.86], name: ['kleintje', -0.4, 0.84], spoiler: [0.13, 0.03], wipers: [0.16, 0.24], exhaust: [-0.42, 0.375], reflex: 0.43, aerial: 1 },
  },
  sedan: {
    w: 1.84, l: 4.6, h: 1.45, arch: 0.365, deck: 2.12, bow: [0.045, 0, 0.012], glass: [0.035, 0.03, 0.03], g: [[0, 0.7, 1, 1.2, 1.34, 2, 2.4, 3], [0, 0.42, 0.6, 0.7, 1.02, 1.965, 2.42, 3]], lid: 0.56,
    lines: [
      [[2.17, , , -2.15], [0.84, 0.81, 0.84], [3.6, 4], [0.2, 0.19, 0.18, 0.18, 0.19, 0.27, 0.31], [0.03, 0.02, 0.03]],
      [[2.26, , , -2.25], [0.88, 0.85, 0.88], [3.6, 4.2], [0.28, 0.275, 0.26, 0.255, 0.265, 0.35, 0.39], [0.04, 0.02, 0.03]],
      [[2.3, , , -2.3], [0.912, 0.9, 0.912], [3.3, 4], [0.48, 0.49, 0.51, 0.51, 0.57, 0.58, 0.58], [0.1, 0.04, 0.06]],
      [[2.235, , , -2.265], [0.9, 0.893, 0.9], [2.9, 3.6], [0.68, 0.7, 0.775, 0.815, 0.86, 0.875, 0.88], [0.05, 0.03, 0.035]],
      [[2.12, , , -2.21], [0.83, 0.835, 0.83], [2.7, 3.5], [0.75, 0.76, 0.84, 0.89, 0.945, 0.965, 0.975], [0.05, 0.03, 0.03]],
      [[1.03, 0.55, -1.42, -1.82], [0.79, 0.8, 0.765], [3, 3.4], [0.965, 0.96, 0.94, 0.925, 0.955, 0.975, 0.995], [0.01, 0.01, 0.01]],
      [[0.2, -0.02, -0.92, -1.16], [0.6, 0.6, 0.57], [3, 3.2], [1.38, 1.375, 1.365, 1.362, 1.36, 1.35, 1.355], [0.04, 0.05, 0.05]],
      [[0, -0.15, -0.8, -1], [0.48, 0.48, 0.45], [3, 3.4], [1.425, 1.425, 1.42, 1.42, 1.418, 1.41, 1.41], [0.2, 0.2, 0.2]],
      [[-0.2, -0.25, -0.6, -0.7], [0, 0, 0], [3, 3], [1.447, 1.447, 1.45, 1.45, 1.445, 1.44, 1.44], [0, 0, 0]],
    ],
    parts: {
      posts: [1.2, 2.36], bposts: [[-0.32, -0.1, 0.035], [-1.02, -0.3, 0.014]], win: { side: [6.1, 7.8, 0.05, 0.13] },
      face: {
        lamp: [[[0.33, 0.6], [0.64, 0.625], [0.76, 0.735], [0.37, 0.71]], 0.03], tail: [[[2.36, 0.69], [2.7, 0.7], [2.7, 0.86], [2.33, 0.85]], 0.03],
        grille: [[[-1, 0.5], [0.2, 0.5], [0.25, 0.705], [-1, 0.705]], 0.03], intake: [[[-1, 0.26], [0.52, 0.26], [0.58, 0.36], [-1, 0.36]], 0.03], skirt: [[[-1, 0.1], [4, 0.1], [4, 0.245], [-1, 0.245]], 0.01], band: [[[2.5, 0.1], [4, 0.1], [4, 0.44], [2.58, 0.44]], 0.04], recess: [[[2.77, 0.655], [4, 0.655], [4, 0.835], [2.78, 0.835]], 0.03],
      },
      clear: [[[2.3, 0.75], [2.62, 0.75], [2.62, 0.8], [2.3, 0.8]], 0.01],
      doors: [[[[0.7, 0.25], [0.74, 0.5], [0.73, 0.8], [0.68, 0.94], [0.1, 1.39], [-0.36, 1.395], [-0.245, 0.25]], 0.05], [[[-0.245, 0.25], [-0.36, 1.395], [-0.98, 1.38], [-1.2, 0.96], [-1.2, 0.84], [-0.93, 0.25]], 0.05]],
      bonnet: [[-1, 2.2], [0.48, 2.17], [0.66, 2], [0.76, 1.6], [0.79, 0.9], [0.79, 0.6], [-1, 0.6]], gate: [[-1, -1.66], [0.62, -1.6], [0.71, -1.8], [0.71, -2.5], [-1, -2.5]],
      bumper: [[[-1, 0], [0.7, 0], [0.7, 0.59], [-1, 0.59]], [[2.3, 0], [4, 0], [4, 0.55], [2.3, 0.55]]],
    },
    wheels: { look: 'ten', rim: 0.7 }, cabin: { rows: [-0.98] },
    trim: { lamps: [[0.58, 0.675, 0.042], [0.46, 0.665, 0.036]], drl: [[0.36, 0.612], [0.64, 0.638]], tails: [[[2.38, 0.83], [2.67, 0.835]], [[2.39, 0.72], [2.67, 0.725]]], slats: [[0.54, 0.2], [0.575, 0.21], [0.61, 0.215], [0.645, 0.22], [0.68, 0.225], [0.31, 0.52]], mirror: [0.88, 0.98, 0.66], handles: [[-0.18, 0.79], [-1.02, 0.82]], plates: [0.42, 0.74], badge: ['baron', 0.765, 0.905], name: ['baron300', -0.46, 0.64], wipers: [0.16, 0.24], exhaust: [-0.5, 0.35, 0.5], reflex: 0.41, fin: [1.44, -0.95], chrome: true },
  },
  suv: {
    w: 1.98, l: 4.7, h: 1.85, wheel: 0.38, arch: 0.435, deck: 4, bow: [0.05, 0, 0], glass: [0.03, 0.025, 0.02], g: [[0, 0.7, 1, 1.22, 1.38, 2, 2.4, 3], [0, 0.42, 0.6, 0.7, 1.02, 1.95, 2.42, 3]],
    lines: [
      [[2.22, , , -2.2], [0.9, 0.86, 0.9], [4, 4.5], [0.34, 0.31, 0.29, 0.285, 0.3, 0.39, 0.43], [0.03, 0.02, 0.03]],
      [[2.31, , , -2.31], [0.955, 0.92, 0.955], [4, 4.6], [0.42, 0.41, 0.4, 0.4, 0.41, 0.48, 0.51], [0.04, 0.03, 0.04]],
      [[2.35, , , -2.35], [0.982, 0.97, 0.982], [3.9, 4.6], [0.66, 0.67, 0.7, 0.7, 0.75, 0.75, 0.74], [0.09, 0.04, 0.05]],
      [[2.3, , , -2.31], [0.97, 0.965, 0.972], [3.5, 4.4], [0.96, 0.97, 1.02, 1.04, 1.07, 1.08, 1.06], [0.06, 0.03, 0.03]],
      [[2.2, , , -2.27], [0.905, 0.91, 0.91], [3.2, 4.3], [1.04, 1.045, 1.09, 1.12, 1.16, 1.175, 1.175], [0.06, 0.03, 0.02]],
      [[1.12, 0.52, -1.5, -2.24], [0.86, 0.875, 0.87], [3.4, 4.6], [1.185, 1.18, 1.16, 1.145, 1.175, 1.19, 1.2], [0.01, 0.01, 0.01]],
      [[0.46, 0.2, -1.5, -1.98], [0.72, 0.73, 0.71], [3.4, 4.8], [1.735, 1.73, 1.72, 1.715, 1.715, 1.71, 1.715], [0.04, 0.05, 0.04]],
      [[0.22, 0.05, -1.35, -1.8], [0.58, 0.6, 0.58], [3, 4], [1.8, 1.8, 1.795, 1.795, 1.795, 1.79, 1.785], [0.2, 0.2, 0.2]],
      [[-0.1, -0.2, -1.1, -1.3], [0, 0, 0], [3, 3], [1.835, 1.835, 1.84, 1.84, 1.835, 1.83, 1.825], [0, 0, 0]],
    ],
    parts: {
      posts: [1.22, 2.42], bposts: [[-0.3, -0.06, 0.04], [-1.22, -0.12, 0.05]], win: { side: [6.1, 7.8, 0.05, 0.07] },
      face: {
        lamp: [[[0.4, 0.86], [0.68, 0.88], [0.74, 1], [0.42, 0.985]], 0.03], tail: [[[2.36, 0.78], [2.58, 0.77], [2.58, 1.15], [2.38, 1.14]], 0.03],
        grille: [[[-1, 0.76], [0.31, 0.76], [0.35, 0.97], [-1, 0.97]], 0.04], intake: [[[-1, 0.46], [0.5, 0.46], [0.56, 0.6], [-1, 0.6]], 0.04], skirt: [[[-1, 0.1], [4, 0.1], [4, 0.43], [-1, 0.43]], 0.02], fog: [[[0.6, 0.5], [0.7, 0.5], [0.7, 0.6], [0.6, 0.6]], 0.03], band: [[[2.4, 0.1], [4, 0.1], [4, 0.64], [2.5, 0.64]], 0.04], recess: [[[2.79, 0.845], [4, 0.845], [4, 1.035], [2.8, 1.035]], 0.03],
      },
      clear: [[[2.3, 0.88], [2.8, 0.88], [2.8, 0.96], [2.3, 0.96]], 0.01],
      doors: [[[[0.7, 0.4], [0.74, 0.7], [0.73, 1], [0.68, 1.16], [0.22, 1.74], [-0.345, 1.745], [-0.264, 0.4]], 0.05], [[[-0.264, 0.4], [-0.345, 1.745], [-1.18, 1.735], [-1.27, 1.17], [-1.27, 0.95], [-0.93, 0.4]], 0.05]],
      bonnet: [[-1, 2.28], [0.56, 2.26], [0.74, 2.1], [0.82, 1.7], [0.86, 0.9], [0.86, 0.6], [-1, 0.6]], gate: [[-1, 0.74], [0.66, 0.74], [0.735, 1.15], [0.7, 1.45], [0.57, 2], [-1, 2]],
      bumper: [[[-1, 0], [0.72, 0], [0.72, 0.8], [-1, 0.8]], [[2.3, 0], [4, 0], [4, 0.73], [2.3, 0.73]]],
    },
    clad: 0.045, wheels: { look: 'five', rim: 0.68, w: 0.24 }, cabin: { rows: [-1.02], floor: 0.4 },
    trim: { lamps: [[0.62, 0.935, 0.045], [0.5, 0.925, 0.04]], fogs: [[0.65, 0.55, 0.03]], drl: [[0.43, 0.875], [0.68, 0.895]], tails: [[[2.41, 1.1], [2.54, 1.1]], [[2.41, 1.03], [2.54, 1.03]], [[2.4, 0.83], [2.54, 0.83]]], slats: [[0.8, 0.31], [0.845, 0.32], [0.89, 0.33], [0.935, 0.34], [0.53, 0.52]], mirror: [0.95, 1.24, 0.66], handles: [[-0.16, 1.02], [-1.12, 1.05]], plates: [0.68, 0.94], badge: ['dijk', 0.865, 1.1, { paint: 0, color: 0x0b0c0d }], name: ['dijkgraaf', -0.45, 0.8], spoiler: [0.14, 0.035], wipers: [0.16, 0.24], exhaust: [-0.55, 0.5, 0.55], reflex: 0.6, fin: [1.835, -1.5], rails: [8.62], chrome: true },
  },
  sport: {
    w: 1.92, l: 4.3, h: 1.2, arch: 0.37, deck: 2.05, bow: [0.05, 0, 0.02], glass: [0.035, 0.03, 0.03], g: [[0, 0.7, 1, 1.18, 1.34, 2, 2.4, 3], [0, 0.42, 0.58, 0.69, 1.02, 2.02, 2.42, 3]], lid: 0.62,
    lines: [
      [[2.06, , , -2.0], [0.86, 0.83, 0.87], [3, 4], [0.13, 0.125, 0.125, 0.125, 0.135, 0.22, 0.26], [0.02, 0.02, 0.02]],
      [[2.13, , , -2.09], [0.91, 0.87, 0.92], [2.8, 3.8], [0.19, 0.19, 0.19, 0.2, 0.215, 0.3, 0.34], [0.03, 0.03, 0.03]],
      [[2.15, , , -2.15], [0.952, 0.915, 0.952], [2.6, 3.4], [0.36, 0.38, 0.44, 0.43, 0.5, 0.52, 0.53], [0.08, 0.04, 0.06]],
      [[2.05, , , -2.14], [0.935, 0.9, 0.945], [2.4, 3], [0.51, 0.575, 0.74, 0.725, 0.76, 0.785, 0.78], [0.05, 0.05, 0.03]],
      [[1.9, , , -2.1], [0.83, 0.845, 0.86], [2.3, 3], [0.56, 0.62, 0.79, 0.78, 0.83, 0.855, 0.86], [0.08, 0.04, 0.02]],
      [[1.02, 0.4, -1.1, -1.72], [0.77, 0.785, 0.7], [2.8, 2.8], [0.77, 0.765, 0.765, 0.765, 0.815, 0.85, 0.86], [0.01, 0.01, 0.01]],
      [[0.12, -0.16, -0.55, -0.82], [0.54, 0.55, 0.5], [2.8, 2.8], [1.135, 1.13, 1.12, 1.115, 1.105, 1.1, 1.11], [0.04, 0.05, 0.05]],
      [[-0.08, -0.25, -0.5, -0.68], [0.42, 0.43, 0.38], [3, 3], [1.175, 1.175, 1.17, 1.17, 1.16, 1.155, 1.155], [0.2, 0.2, 0.2]],
      [[-0.22, -0.28, -0.4, -0.45], [0, 0, 0], [3, 3], [1.195, 1.195, 1.197, 1.197, 1.19, 1.185, 1.185], [0, 0, 0]],
    ],
    parts: {
      posts: [1.18, 2.3], bposts: [[-0.62, -0.5, 0.02]], win: { side: [6.1, 7.8, 0.045, 0.1] },
      face: {
        lamp: [[[0.42, 0.455], [0.66, 0.515], [0.76, 0.635], [0.5, 0.54]], 0.025], tail: [[[2.32, 0.66], [2.72, 0.7], [2.72, 0.775], [2.3, 0.765]], 0.02],
        grille: [[[-1, 0.19], [0.36, 0.19], [0.4, 0.33], [-1, 0.36]], 0.04], fog: [[[0.47, 0.2], [0.68, 0.2], [0.7, 0.36], [0.52, 0.32]], 0.03], skirt: [[[-1, 0.05], [4, 0.05], [4, 0.19], [-1, 0.185]], 0.01], band: [[[2.4, 0.1], [4, 0.1], [4, 0.45], [2.5, 0.45]], 0.03], recess: [[[2.77, 0.47], [4, 0.47], [4, 0.64], [2.78, 0.64]], 0.03],
      },
      bands: [[[[2.27, 0.647], [2.74, 0.663], [4, 0.663], [4, 0.79], [2.74, 0.79], [2.25, 0.777]], 0.02, 0x090a0b]], // a dark panel from lamp to lamp
      doors: [[[[0.52, 0.2], [0.56, 0.4], [0.55, 0.62], [0.5, 0.78], [-0.1, 1.14], [-0.5, 1.13], [-0.72, 0.82], [-0.7, 0.5], [-0.62, 0.2]], 0.06]],
      bonnet: [[-1, 1.86], [0.4, 1.82], [0.6, 1.6], [0.72, 1.2], [0.76, 0.8], [0.76, 0.5], [-1, 0.5]], gate: [[-1, -1.62], [0.6, -1.5], [0.7, -1.8], [0.7, -2.5], [-1, -2.5]],
      bumper: [[[-1, 0], [0.7, 0], [0.7, 0.44], [-1, 0.44]], [[2.3, 0], [4, 0], [4, 0.6], [2.3, 0.6]]],
    },
    wheels: { look: 'twin', rim: 0.76, w: 0.22, color: 0x959b9f, brake: 0xd8b21c }, cabin: { rows: [], floor: 0.17, cloth: { color: 0x4a1210, rough: 0.6 } },
    trim: { lamps: [[0.6, 0.522, 0.032], [0.7, 0.55, 0.026]], drl: [[0.45, 0.468], [0.7, 0.528]], tails: [[[2.34, 0.735], [2.69, 0.75]]], slats: [[0.25, 0.36]], mirror: [0.88, 0.83, 0.5], handles: [[-0.5, 0.66]], plates: [0.375, 0.555], badge: ['zoef', 0.515, 0.72], name: ['zoefr', -0.42, 0.69], wing: [1.42, 1.0, -1.98], wipers: [0.16, 0.24], exhaust: [-0.4, 0.34, 0.4], reflex: 0.4 },
  },
};
CARS.van = {
  w: 2, l: 5.4, h: 2.35, wheel: 0.38, arch: 0.42, deck: 4, cabover: true, bow: [0.05, 0, 0], glass: [0.04, 0.012, 0.01], g: [[0, 0.7, 1, 1.1, 1.5, 2, 3], [0, 0.45, 0.7, 1.02, 1.45, 1.97, 3]],
  lines: [
    [[2.55, , , -2.64], [0.92, 0.93, 0.93], [3.8, 9], [0.3, 0.29, 0.28, 0.28, 0.28, 0.3, 0.32], [0.03, 0.02, 0.03]],
    [[2.66, , , -2.69], [0.96, 0.97, 0.97], [3.6, 9], [0.42, 0.41, 0.4, 0.4, 0.4, 0.42, 0.44], [0.04, 0.03, 0.03]],
    [[2.7, , , -2.7], [0.992, 0.988, 0.985], [3.4, 9], [0.62, 0.64, 0.7, 0.7, 0.72, 0.72, 0.72], [0.08, 0.1, 0.03]],
    [[2.63, , , -2.7], [0.98, 0.984, 0.98], [3, 9], [0.94, 0.97, 1.08, 1.1, 1.12, 1.12, 1.12], [0.08, 0.03, 0.02]],
    [[2.49, , , -2.695], [0.89, 0.955, 0.955], [2.8, 9], [1.05, 1.08, 1.21, 1.25, 1.27, 1.27, 1.27], [0.06, 0.02, 0.02]],
    [[2.03, 1.42, -1.7, -2.69], [0.865, 0.945, 0.945], [2.9, 9], [1.27, 1.27, 1.275, 1.28, 1.29, 1.29, 1.29], [0.01, 0.01, 0.01]],
    [[1.33, 1.05, -1.8, -2.67], [0.8, 0.885, 0.885], [3.4, 9], [2.04, 2.04, 2.04, 2.04, 2.04, 2.04, 2.04], [0.05, 0.03, 0.03]],
    [[1.02, 0.85, -1.9, -2.6], [0.66, 0.74, 0.74], [3.2, 6], [2.27, 2.27, 2.275, 2.28, 2.28, 2.275, 2.27], [0.14, 0.12, 0.08]],
    [[0.5, 0.4, -2, -2.2], [0, 0, 0], [3, 3], [2.34, 2.34, 2.345, 2.35, 2.35, 2.345, 2.34], [0, 0, 0]],
  ],
  parts: {
    posts: [1, 2.5], bposts: [], blind: true, cowl: 5.35, win: { side: [6.12, 7.7, 0.05, 0.05], screen: [6.06, 7.8, 0.03], spans: [[0.68, 9]] },
    face: {
      lamp: [[[0.48, 0.8], [0.76, 0.86], [0.84, 1.1], [0.56, 0.98]], 0.04], tail: [[[2.47, 0.8], [2.535, 0.8], [2.535, 1.3], [2.47, 1.3]], 0.02], grille: [[[-1, 0.7], [0.4, 0.7], [0.45, 0.93], [-1, 0.93]], 0.04],
      intake: [[[-1, 0.4], [0.5, 0.4], [0.54, 0.54], [-1, 0.54]], 0.03], band: [[[1.17, 0.63], [1.83, 0.63], [1.83, 0.74], [1.17, 0.74]], 0.03], skirt: [[[-1, 0.1], [4, 0.1], [4, 0.45], [-1, 0.6]], 0.02],
    },
    doors: [[[[1.42, 0.36], [1.5, 0.8], [1.52, 1.25], [1.46, 1.42], [1.08, 2.05], [0.62, 2.08], [0.62, 0.36]], 0.06], [[[0.56, 0.36], [0.56, 2.1], [-0.62, 2.1], [-0.62, 0.36]], 0.05]],
    bonnet: [[-1, 2.62], [0.6, 2.58], [0.8, 2.4], [0.86, 2.1], [0.86, 1.5], [-1, 1.5]], gate: [[0, 0.52], [0.86, 0.52], [0.86, 1.3], [0.8, 2.14], [0, 2.14]],
    bumper: [[[-1, 0], [0.68, 0], [0.68, 0.68], [-1, 0.68]], [[2.3, 0], [4, 0], [4, 0.5], [2.3, 0.5]]],
  },
  wheels: { look: 'steel', rim: 0.6, w: 0.22, color: 0x9a9fa3 }, cabin: { rows: [], floor: 0.5, dash: { y: 1.27, z: 1.84 }, wall: 0.5 },
  trim: { lamps: [[0.63, 0.905, 0.055], [0.74, 0.96, 0.04]], drl: [[0.5, 0.825], [0.74, 0.88]], tails: [[[2.5, 0.84], [2.5, 1.0]], [[2.5, 1.06], [2.5, 1.24]]], slats: [[0.76, 0.41], [0.82, 0.42], [0.88, 0.43], [0.47, 0.5]], mirror: [0.95, 1.36, 1.42], mirrors: PLASTIC, tall: 1.6, handles: [[0.74, 1.12], [0.44, 1.12]], plates: [0.56, 0.62], badge: ['sjouwer', 0.98, 1.02], name: ['sjouwerxl', -0.45, 1.2], wipers: [0.16, 0.24], rail: [1.2, 0.5, -1.95], hinges: [0.8, 1.15, 1.9], flaps: true, letters: [['firm', -1.58, 1.66, 1.76, 0.667]] },
};
const change = (t, o) => ({ ...t, ...o, parts: { ...t.parts, ...o.parts, face: { ...t.parts.face, ...o.parts?.face } }, trim: { ...t.trim, ...o.trim } });
{
  const { sedan } = CARS; const line = (i, z, w, n, y, r) => { const l = sedan.lines[i]; return [z, w ?? l[1], n ?? l[2], y ?? l[3], r ?? l[4]]; };
  CARS.taxi = change(sedan, { wheels: { look: 'steel', rim: 0.68, color: 0x5d6165 }, trim: { sign: [1.45, 0.02], name: ['baron300', -0.46, 0.64], chrome: false } });
  CARS.estate = change(sedan, {
    l: 4.8, h: 1.5, deck: 4, lid: undefined, g: [[0, 0.7, 1, 1.2, 1.34, 2, 2.4, 3], [0, 0.42, 0.6, 0.7, 1.02, 1.93, 2.42, 3]],
    lines: [line(0, [2.27, , , -2.27]), line(1, [2.36, , , -2.36]), line(2, [2.4, , , -2.4]), line(3, [2.335, , , -2.365], null, [2.9, 4]), line(4, [2.22, , , -2.33], null, [2.7, 4], [0.75, 0.76, 0.84, 0.89, 0.945, 0.965, 0.965]),
      line(5, [1.1, 0.6, -1.65, -2.31], [0.79, 0.8, 0.785], [3, 4.2], [0.965, 0.96, 0.94, 0.925, 0.955, 0.975, 0.985]), line(6, [0.28, 0.05, -1.5, -1.93], [0.6, 0.61, 0.59], [3, 4.4], [1.41, 1.405, 1.4, 1.4, 1.402, 1.398, 1.4]),
      line(7, [0.08, -0.1, -1.35, -1.75], [0.48, 0.49, 0.47], [3, 4], [1.46, 1.46, 1.462, 1.462, 1.46, 1.455, 1.45]), line(8, [-0.15, -0.25, -1.1, -1.3], null, null, [1.487, 1.487, 1.492, 1.495, 1.49, 1.48, 1.475])],
    parts: { posts: [1.2, 2.44], bposts: [[-0.27, -0.1, 0.035], [-1.16, -0.16, 0.035]], win: { side: [6.1, 7.8, 0.05, 0.06] },
      face: { tail: [[[2.34, 0.7], [2.62, 0.7], [2.56, 0.96], [2.36, 0.94]], 0.03] }, clear: [[[2.3, 0.77], [2.8, 0.77], [2.8, 0.83], [2.3, 0.83]], 0.01],
      doors: [[[[0.76, 0.25], [0.8, 0.5], [0.79, 0.8], [0.74, 0.94], [0.16, 1.425], [-0.313, 1.43], [-0.195, 0.25]], 0.05], [[[-0.195, 0.25], [-0.313, 1.43], [-1.12, 1.42], [-1.26, 0.96], [-1.26, 0.84], [-0.99, 0.25]], 0.05]],
      bonnet: [[-1, 2.3], [0.48, 2.27], [0.66, 2.1], [0.76, 1.7], [0.79, 1], [0.79, 0.7], [-1, 0.7]], gate: [[-1, 0.57], [0.56, 0.57], [0.66, 0.96], [0.62, 1.2], [0.42, 1.65], [-1, 1.65]] },
    wheels: { look: 'five', rim: 0.7 }, cabin: { rows: [-0.98] },
    trim: { tails: [[[2.4, 0.915], [2.55, 0.915]], [[2.39, 0.87], [2.56, 0.87]], [[2.38, 0.735], [2.6, 0.735]]], mirror: [0.88, 0.98, 0.72], handles: [[-0.13, 0.79], [-1.06, 0.82]], name: ['combi', -0.45, 0.61], fin: [1.48, -1.5], rails: [8.62], spoiler: [0.1, 0.028] } });
  CARS.wacht = change(CARS.estate, { w: 1.86, l: 4.7, lines: CARS.estate.lines.map(([z, w, n, y, r]) => [z.map((k) => k * 4.7 / 4.8), w.map((k) => k * 1.86 / 1.84), n, y, r]), livery: [0.5, 0.8, 0.52], wheels: { look: 'steel', rim: 0.7, color: 0x24272a }, trim: { name: ['wacht', 0, 0.62], letters: [['wacht', (y) => -0.17 - 0.1 * y, 0.395, 1.34, 0.165]], rails: undefined, bar: [1.5, -0.1], chrome: false } });
  const { van } = CARS;
  CARS.wachtbus = change(van, {
    w: 2.1, l: 5.6, h: 2.5, lines: van.lines.map(([z, w, n, y, r], i) => [z.map((k) => k * 5.6 / 5.4), w.map((k) => k * 1.05), n, y.map((k) => (i > 5 ? k + 0.14 : i > 3 ? k + 0.03 : k)), r]), livery: [0.76, 1.16, 0.62],
    parts: { blind: false, face: { band: null }, win: { side: [6.12, 7.8, 0.05, 0.05], screen: [6.06, 7.86, 0.03], rear: [6.3, 7.6, 0.2], spans: [[0.72, 9], [-0.62, 0.46], [-2.25, -0.86]] },
      doors: [[[[1.46, 0.36], [1.55, 0.8], [1.57, 1.28], [1.5, 1.45], [1.12, 2.18], [0.66, 2.22], [0.66, 0.36]], 0.06], [[[0.58, 0.36], [0.58, 2.24], [-0.73, 2.24], [-0.73, 0.36]], 0.05]],
      bonnet: van.parts.bonnet.map(([x, z]) => [x * 1.05, z * 1.037]), gate: van.parts.gate.map(([x, y]) => [x * 1.05, y > 2 ? y + 0.12 : y]) },
    cabin: { rows: [-0.5, -1.4], floor: 0.5, dash: { y: 1.3, z: 1.91 } }, wheels: { look: 'steel', rim: 0.6, w: 0.24, color: 0x24272a },
    trim: { mirror: [1, 1.42, 1.48], name: ['wacht', 0, 1.36], badge: ['crest', 0.98, 1.62], bar: [2.47, 0.7], wide: 1.25, rail: [1.24, 0.52, -2.05], letters: [['wacht', -0.075, 0.635, 1.2, 0.155]], handles: [[0.78, 1.24], [0.42, 1.24]] } });
  CARS.limo = change(sedan, {
    w: 1.9, l: 5.6, lines: sedan.lines.map(([z, w, n, y, r]) => [Array.from({ length: 4 }, (_, i) => (z[i] === undefined ? undefined : i < 2 ? z[i] + 0.5 : z[i] - 0.5)), w.map((k) => k * 1.9 / 1.84), n, y, r]), g: [[0, 0.7, 1, 1.18, 1.3, 2, 2.4, 3], [0, 0.42, 0.6, 0.7, 1.02, 1.98, 2.42, 3]],
    parts: { posts: [1.18, 2.36], bposts: [[0.2, -0.08, 0.04], [-0.72, 0, 0.07], [-1.5, -0.24, 0.014]], win: { side: [6.1, 7.8, 0.05, 0.2] },
      face: { grille: [[[-1, 0.46], [0.2, 0.46], [0.23, 0.74], [-1, 0.74]], 0.02] },
      doors: [[[[1.2, 0.25], [1.24, 0.5], [1.23, 0.8], [1.18, 0.94], [0.6, 1.39], [0.18, 1.395], [0.22, 0.94], [0.22, 0.25]], 0.05], [[[-0.62, 0.25], [-0.62, 0.94], [-0.66, 1.395], [-1.48, 1.38], [-1.7, 0.96], [-1.7, 0.84], [-1.3, 0.25]], 0.05]],
      bonnet: sedan.parts.bonnet.map(([x, z]) => [x, z + 0.5]), gate: sedan.parts.gate.map(([x, z]) => [x, z - 0.5]) },
    wheels: { look: 'fan', rim: 0.72 }, cabin: { rows: [-1.42], cloth: { color: 0x8d7f68, rough: 0.7 } },
    trim: { slats: [], bars: 9, mirror: [0.91, 0.98, 1.16], handles: [[0.34, 0.79], [-1.5, 0.82]], name: ['directie', -0.46, 0.64], fin: [1.44, -1.4], exhaust: null } });
}

const M = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z); const OUT = new THREE.Matrix4().makeRotationY(-Math.PI / 2); // turned parts have x for an axis: this points it at z
const HEAD = { color: 0xfff1dc, rough: 0.12, kind: K.HEAD }; const DAY = { color: 0xf4f6ff, rough: 0.2, kind: K.DAY }; const TAIL = { color: 0xe01a0c, rough: 0.2, kind: K.TAIL }; const BRAKE = { color: 0xc8180c, rough: 0.2, kind: K.BRAKE }; const UNDER = { color: 0x0c0c0d, rough: 0.95, ao: 0.4 };

// lod: 0 near to 3 hardly more than the outline. Also says where the lamps on the left are, for what glows round them: in front, behind and blue.
export function car(type, lod) {
  const t = CARS[type]; const out = { solid: new Skin(), glass: new Skin() }; const { solid } = out; const s = body(out, t, lod); const f = t.trim; const S = SEATS[type]; const { W, zF, zR } = s; const near = lod === 0;
  // A bar that follows the body at a depth under its skin, given in (u, height), on both sides.
  const strip = (pts, depth, r, o, seg = near ? 6 : 4) => { const p = pts.map(([u, y]) => { const e = s.spot(u, y, -depth).elements; return [e[12], e[13], e[14]]; }); if (pts[0][0] < 1e-6 || pts[0][0] > 2.999) solid.tube([...p.slice(1).reverse().map(([x, y, z]) => [-x, y, z]), ...p], r, o, seg); else { solid.tube(p, r, o, seg); solid.tube(p.map(([x, y, z]) => [-x, y, z]), r, o, seg); } };
  const line = (u0, y0, u1, y1, n = near ? 6 : 3) => steps(0, 1, n).map((k) => [u0 + (u1 - u0) * k, y0 + (y1 - y0) * k]);
  const tail = (x) => steps(2.4, 3, 60).find((u) => s.at(u, 2)[0] < Math.abs(x)) ?? 3; // where on the tail that is
  const pair = (fn) => { const a = solid.size; const b = solid.i.length; fn(); solid.mirror(a, b); };
  // Lettering on the sides follows the body. [drawing, z of its middle or the gap between two doors that runs there, height, width, height]
  const on = (z, y, out) => { let q = z; for (let i = 0; ; i++) { const e = s.spot(s.uz(q), y, out).elements; if (i > 2) return e; q += z - e[14]; } }; const [cols, rows, up] = [[12, 6, 0.003], [8, 3, 0.006], [3, 2, 0.012], [1, 1, 0.03]][lod];
  for (const [n, z, y, w, h] of f.letters ?? []) for (const k of [1, -1]) for (const [u0, u1, e] of z.call && lod < 2 ? [[0, 0.5, 0.006], [0.5, 1, -0.006]] : [[0, 1, 0]]) {
    const [a, b, c, d] = art(n); solid.sheet((u, v) => { const q = y + (v - 0.5) * h; const m = on((z.call ? z(q) : z) + k * (w * (0.5 - u) + e), q, up); return [m[12] * k, m[13], m[14]]; }, steps(u0, u1, cols), steps(0, 1, rows), { ...SKIN, kind: K.DECAL }, (u, v) => [a + (c - a) * u, b + (d - b) * v]);
  }
  for (const [z, front] of [[zF, true], [zR, false]]) wheel(solid, { x: W - 0.1, z, r: s.wheel, steer: front, ...t.wheels }, lod);
  const spot = (u, y) => s.spot(u, y, 0.06).elements.slice(12, 15); const mean = (k) => f.tails.flat().reduce((sum, p) => sum + p[k], 0) / f.tails.length / 2; out.lamps = [spot(...f.lamps[0]), spot(mean(0), mean(1)), f.bar && [0.35 * (f.wide ?? 1), f.bar[0] + 0.06, f.bar[1]]];
  if (lod > 1) { const e = s.at(3, 7.72); solid.box(0, e[1], e[2] - 0.01, 0.3, 0.03, 0.02, 0, { ...BRAKE, color: 0x900f07 }); }
  if (lod > 2) { const y = t.lines[0][3][3] + 0.06; solid.quad([W - 0.08, y, zF + 0.5], [-W + 0.08, y, zF + 0.5], [-W + 0.08, y, zR - 0.5], [W - 0.08, y, zR - 0.5], UNDER); for (const [u, i] of [[0, 0], [3, 1]]) solid.place(s.spot(u, f.plates[i], 0.08), () => sticker(solid, null, 0.52, 0.11, { kind: K.PLATE, paint: type === 'taxi' ? 1 : 0, rough: 0.4 })); lights(out, f, lod); driver(solid, S); return out; }
  // Floor, and the wheel wells closed off towards the inside.
  const A = s.arches[0][2]; const I = W - 0.3; solid.box(0, 0.23, (zF + zR) / 2, t.lines[0][1][1] * 2 - 0.08, 0.07, zF - zR - A * 2 + 0.02, 0.02, UNDER); solid.box(0, t.lines[0][3][3] + 0.05, (zF + zR) / 2, I * 2, 0.07, zF - zR + A * 2 + 0.1, 0.02, UNDER);
  const wide = (z) => { const u = z > zF || z < zR ? steps(z > zF ? 0 : 2, z > zF ? 1 : 3, 30).find((u) => (z > zF ? s.at(u, 2)[2] < z : s.at(u, 2)[2] < z)) ?? 1 : s.uz(z); return Math.min(W, s.at(u, 2.6)[0]) - 0.05; };
  pair(() => s.arches.forEach(([z, y, r]) => { const top = y + r + 0.015; const [a, b] = [z - r - 0.015, z + r + 0.015]; const [p, q] = [wide(a), wide(b)]; const e = 0.004;
    const rim = steps(-0.62, 0.62, 12).map((k) => solid.vert([I, y + Math.cos(k * Math.PI) * (r + 0.015), z - Math.sin(k * Math.PI) * (r + 0.015)], [1, 0, 0], UNDER)); for (let k = 1; k < 12; k++) solid.tri(rim[0], rim[k + 1], rim[k]); // seen from outside, behind the wheel
    if (z > 0 && !t.cabover) return; // the bonnet hides the rest
    solid.quad([p, top, a], [I, top, a], [I, top, b], [q, top, b], UNDER); solid.quad([I - e, 0.2, a], [I - e, 0.2, b], [I - e, top, b], [I - e, top, a], UNDER); solid.quad([q, 0.2, b], [q, top, b], [I, top, b], [I, 0.2, b], UNDER); solid.quad([p, 0.2, a], [I, 0.2, a], [I, top, a], [p, top, a], UNDER);
    solid.quad([I - 2 * e, 0.2, b], [I - 2 * e, 0.2, a], [I - 2 * e, top, a], [I - 2 * e, top, b], UNDER); solid.quad([q, top + e, b], [I, top + e, b], [I, top + e, a], [p, top + e, a], UNDER); })); // the last two are what one sees from the seats
  const belt = s.at(1.44, 6)[1]; if (lod < 2) { cabin(solid, { S, W, belt, ...t.cabin }, lod); doors(solid, t, s, belt, lod); }
  if (t.cabin.wall) { const z = t.cabin.wall; const half = (y) => s.spot(s.uz(z), y).elements[12] - 0.03; solid.sheet((u, y) => [u * half(y), y, z], [-1, 0, 1], steps(0.35, 2.03, 7), { color: 0x74787b, rough: 0.8, ao: 0.6, kind: K.INSIDE }); } // between cab and load
  const [mx, my, mz] = f.mirror; mirrors(solid, mx, my, mz, lod, 1, f.mirrors ?? PAINT, f.tall);
  plate(solid, s.spot(0, f.plates[0], 0.014), type === 'taxi', lod); plate(solid, s.spot(3, f.plates[1], lod < 2 && t.parts.face.recess ? -0.013 : 0.014), type === 'taxi', lod);
  if (f.flaps) pair(() => solid.box(W - 0.12, 0.3, zR - s.arches[0][2] - 0.05, 0.22, 0.34, 0.012, 0.005, UNDER));
  if (f.rail) { const [y, a, b] = f.rail; strip(line(s.uz(a), y, s.uz(b), y, lod > 1 ? 4 : 10), 0.004, 0.014, { ...PLASTIC, ao: 0.6 }, lod > 1 ? 4 : 6); }
  lights(out, f, lod); if (lod > 1) { driver(solid, S); return out; }
  if (f.hinges) pair(() => f.hinges.forEach((y) => { const e = s.spot(2.52, y, 0.004).elements; solid.box(e[12] - 0.03, e[13], e[14] - 0.004, 0.13, 0.05, 0.02, 0.006, PAINT); }));
  for (const [z, y] of f.handles) pair(() => { const e = s.spot(s.uz(z), y, 0.012).elements; solid.pillow(e[12] - 0.012, e[13], e[14], 0.012, 0.055, 0.17, { ...PLASTIC, ao: 0.6 }, { e: 0.6, fine: 0.6 }); solid.pillow(e[12], e[13] + 0.008, e[14], 0.028, 0.026, 0.2, f.chrome ? CHROME : PAINT, { e: 0.55, fine: 0.7 }); });
  if (f.spoiler) { // the roof runs on over the rear window
    const [deep, drop] = f.spoiler; const us = steps(2.42, 3, near ? 12 : 5); const root = (u) => s.at(u, 8.72); const foot = (u) => s.at(u, 7.8); const tip = (u) => { const p = s.at(u, 8); const k = smooth(2.42, 2.62, u); return [p[0] * (1 + 0.01 * k), p[1] + drop * k, p[2] - (0.015 + deep) * k]; }; const low = (u) => { const p = tip(u); return [p[0], p[1] - 0.004 - 0.018 * smooth(2.42, 2.5, u), p[2]]; }; const mix = (a, b, k) => a.map((c, i) => c + (b[i] - c) * k);
    pair(() => { solid.sheet((u, v) => mix(tip(u), root(u), v), us, [0, 0.12, 0.5, 1], PAINT); solid.sheet((u, v) => mix(low(u), tip(u), v), us, [0, 1], PAINT); const c = us.findIndex((u) => u > 2.6); for (const [part, o] of [[us.slice(0, c + 1), PAINT], [us.slice(c), { ...PLASTIC, ao: 0.5 }]]) solid.sheet((u, v) => mix(foot(u), low(u), v), part, [0, 1], o); });
    const e = tip(3); solid.box(0, e[1] - 0.012, e[2] - 0.001, 0.34, 0.014, 0.012, 0.004, BRAKE);
  } else if (!f.wing) { const e = s.at(3, 7.72); solid.box(0, e[1], e[2] + 0.03, 0.26, 0.016, 0.03, 0.005, BRAKE, 0, 0.5); }
  for (const [y, u, end] of f.slats) strip(end ? line(end, y, u, y) : line(0, y, u, y), near ? 0.012 : -0.002, 0.007, f.chrome ? CHROME : PLASTIC);
  if (f.chrome) { const g = t.parts.face.grille[0].slice(1, 3); const [lo, hi] = [g[0][1], g[1][1]]; strip([...line(0, lo, g[0][0], lo, 5), ...line(g[0][0], lo, g[1][0], hi, 3).slice(1), ...line(g[1][0], hi, 0.001, hi, 5).slice(1)], -0.003, 0.011, CHROME); }
  if (f.bars) for (let k = 0; k < f.bars; k++) { const g = t.parts.face.grille[0]; const u = (k + 0.5) / f.bars; strip(line(g[1][0] * u + 1e-3, g[1][1], g[2][0] * u + 1e-3, g[2][1], 2), near ? 0.014 : -0.002, 0.0055, CHROME, 5); }
  // Bright strip under the side windows.
  if (f.chrome) pair(() => solid.tube(steps(t.parts.posts[0] + 0.06, t.parts.posts[1] - 0.05, near ? 20 : 7).map((u) => { const p = s.at(u, 6.02); return [p[0] + 0.004, p[1] + 0.004, p[2]]; }), 0.0065, CHROME, 5));
  if (f.fin) pair(() => solid.sheet((u, v) => [(0.021 - 0.015 * v) * Math.sin(Math.PI * u) ** 0.6, f.fin[0] - 0.02 + 0.075 * v, f.fin[1] + 0.09 - 0.15 * v ** 0.8 - u * (0.17 - 0.13 * v ** 0.8)], steps(0, 1, near ? 8 : 4), steps(0, 1, near ? 5 : 2), PAINT)); // the aerial leans back like a shark's fin
  if (f.rails) pair(() => { const v = f.rails[0]; const at = (u, up) => { const p = s.at(u, v); return [p[0], p[1] + up, p[2]]; }; solid.tube([at(1.36, -0.01), at(1.4, 0.04), ...steps(1.45, 2.24, 8).map((u) => at(u, 0.05)), at(2.29, 0.04), at(2.33, -0.01)], 0.013, f.chrome ? CHROME : PLASTIC, near ? 8 : 5); });
  if (f.wing) { // a slim aerofoil that bends down at its ends and stands on two blades
    const [w, y, z] = f.wing; const X = (u) => u * w / 2; const drop = (u) => -0.17 * Math.max(0, Math.abs(u) - 0.72) ** 2 / 0.0784; const deep = (u) => 0.2 - 0.05 * u * u; const us = steps(-1, 1, near ? 24 : 10); const fat = (v) => 0.034 * Math.sqrt(v) * (1 - v) * 2.2;
    const wing = (k) => (u, v) => [X(u) * k, y + drop(u) + 0.028 * v + (k > 0 ? 1 : -0.35) * fat(v), z + deep(u) * (0.5 - v) - 0.05 * u * u]; solid.sheet((u, v) => wing(1)(-u, 1 - v), us, steps(0, 1, near ? 10 : 5), PAINT); solid.sheet((u, v) => wing(-1)(-u, 1 - v), us, steps(0, 1, 5), { ...PLASTIC, ao: 0.6 }); solid.box(0, y + 0.026, z - 0.104, 0.5, 0.012, 0.012, 0.003, BRAKE);
    pair(() => { const x = w * 0.27; const y0 = s.at(2.7, 4)[1] - 0.03; for (const k of [1, -1]) solid.sheet((u, v) => { const q = k > 0 ? 0.5 - u : u - 0.5; return [x + k * 0.007, y0 + (y - y0 + 0.02) * v, z + 0.03 - 0.03 * v + q * (0.13 - 0.04 * v)]; }, [0, 1], steps(0, 1, 3), PLASTIC); });
  }
  pair(() => [...f.lamps, ...(f.fogs ?? [])].forEach(([u, y, r], i) => solid.place(s.spot(u, y, near || i < f.lamps.length ? -0.05 : -0.015).multiply(OUT), () => { const n = near ? 20 : 8; solid.turn(near ? [[0.022, 0.001], [0.019, r * 0.5], [0.01, r * 0.85], [0, r]] : [[0.022, 0.001], [0, r]], HEAD, n); solid.turn(near ? [[0, r], [0.012, r * 1.06], [0.01, r * 1.22], [-0.03, r * 1.3]] : [[0, r], [0.011, r * 1.15], [-0.03, r * 1.3]], { ...CHROME, ao: 0.8 }, n); })));
  { const [n, y, yr, on] = f.badge; solid.place(s.spot(0, y, on ? 0.008 : 0), () => badge(solid, n, 0.1, near, on)); solid.place(s.spot(3, yr), () => badge(solid, n, 0.1, near)); }
  { // The name lies on the skin and faces the way it does, or a strip of paint would show round it.
    const [n, x, y] = f.name; const [a, b, c, d] = art(n); let last;
    for (const i of steps(0, 1, near ? 6 : 3)) {
      const id = [0, 1].map((j) => { const X = Math.abs(x + (0.5 - i) * 0.27); let e; let t = 0.2; for (let k = 0; k < 5; k++) { e = s.spot(3 - t, y + (j - 0.5) * 0.045, 0.002).elements; t = Math.min(0.69, t * X / Math.max(e[12], 1e-6)); } const q = x + (0.5 - i) * 0.27 < 0 ? -1 : 1; return solid.vert([e[12] * q, e[13], e[14]], [e[8] * q, e[9], e[10]], { ...SKIN, kind: K.DECAL }, a + (c - a) * i, b + (d - b) * j); });
      if (last) { solid.tri(last[0], id[0], id[1]); solid.tri(last[0], id[1], last[1]); } last = id;
    }
  }
  for (const x of f.exhaust ? [f.exhaust[0], f.exhaust[2]].filter(Boolean) : []) { const y = f.exhaust[1]; const n = near ? 16 : 8; solid.place(M(x, y, s.spot(tail(x), y).elements[14] + 0.005).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)), () => { solid.turn([[-0.05, 0.03], [0.03, 0.03], [0.034, 0.033], [0.03, 0.036], [-0.12, 0.036]], { ...STEEL, color: 0x9ea3a6, rough: 0.3 }, n); solid.turn([[-0.05, 0.001], [-0.05, 0.03]], UNDER, n); }); }
  if (f.aerial) solid.tube([[0, t.h - 0.03, zR + 0.05], [0, t.h + 0.16, zR - 0.09]], [0.006, 0.0025], PLASTIC, near ? 5 : 3);
  if (f.reflex) pair(() => solid.place(s.spot(2.66, f.reflex, 0.001), () => solid.box(0, 0, 0, 0.15, 0.03, 0.01, near ? 0.004 : 0, { color: 0x8a1510, rough: 0.2 })));
  for (const [a, b] of f.tails) { // light guides: flat bands behind the red glass
    const m = 1.5; const d = [(b[0] - a[0]) * m, b[1] - a[1]]; const l = Math.hypot(...d); const h = near ? 0.0085 : 0.011; const at = (k, q) => { const e = s.spot(a[0] + (d[0] * k - d[1] / l * q) / m, a[1] + d[1] * k + d[0] / l * q, near ? -0.014 : 0.004).elements; return [e[12], e[13], e[14]]; };
    pair(() => solid.sheet(at, steps(0, 1, near ? 8 : 3), [-h, h], { ...TAIL, paint: 1 }));
  }
  strip(line(...f.drl[0], ...f.drl[1], near ? 8 : 4), 0.022, 0.0075, DAY);
  if (!near) return out;
  for (const x of f.wipers) { // the blade lies along the foot of the windscreen
    const at = (u, v) => { const p = s.at(Math.abs(u), v); return [Math.sign(u || 1) * p[0], p[1] + 0.012, p[2] + 0.012]; };
    const a = x > 0.2 ? 0.05 : -0.75; const blade = steps(a, a + 0.72, 6).map((u, i) => at(u, 6.16 + i * 0.035)); solid.tube(blade, 0.008, PLASTIC, 5); solid.tube([at(a + 0.62, 5.9), at(a + 0.36, 6.3)], 0.007, PLASTIC, 5);
  }
  if (t.deck > 3 && !t.cabover) { // and one behind, across the foot of the window
    const at = (u, v) => { const p = s.at(u, v); return [p[0], p[1] + 0.006, p[2] - 0.012]; }; solid.tube(steps(2.985, 2.66, 5).map((u) => at(u, 6.42)), 0.0075, PLASTIC, 5); solid.tube([at(3, 6.12), at(2.97, 6.3), at(2.84, 6.44)], [0.011, 0.008, 0.006], PLASTIC, 6); const p = at(3, 6.12); solid.pillow(...p, 0.036, 0.036, 0.03, PLASTIC, { e: 0.9 });
  }
  return out;
}

// The sides from within, up to the windows, with an armrest on each door. They pass over the rear wheels.
function doors(solid, t, s, belt, lod) {
  const from = solid.size; const start = solid.i.length; const low = (z) => { const [, y, r] = s.arches[1]; const d = Math.abs(z - s.zR) / (r + 0.05); return Math.max(t.lines[0][3][3] + 0.08, d < 1 ? y + (r + 0.05) * Math.sqrt(1 - d * d) : 0); };
  const cloth = { rough: 0.95, ao: 0.6, color: 0x24272b, kind: K.INSIDE, ...t.cabin.cloth }; const top = { color: 0x1b1d20, rough: 0.8, ao: 0.7, kind: K.INSIDE }; const [a, b] = [s.zF - s.arches[0][2] - 0.02, t.cabin.wall ?? s.zR - s.arches[1][2] - 0.06]; const n = lod ? 7 : 14;
  const zs = steps(b, a, n); const foot = zs.map((z) => { let p = 0; let q = 6; for (let i = 0; i < 12; i++) { const m = (p + q) / 2; if (s.at(s.uz(z), m)[1] < low(z)) p = m; else q = m; } return p; });
  solid.sheet((k, v) => { const i = Math.min(n - 1, Math.floor(k)); const f = foot[i] + (foot[i + 1] - foot[i]) * (k - i); const p = s.at(s.uz(b + (a - b) * k / n), f + (6 - f) * v); return [p[0] - 0.035 - 0.03 * Math.min(1, (1 - v) * 4), p[1], p[2]]; }, steps(0, n, n), [0, 0.3, 0.6, 0.72, 0.8, 0.92, 1], (k, v) => (v < 0.75 ? cloth : top));
  for (const [poly] of t.parts.doors) { const z = (Math.max(...poly.map((p) => p[0])) + Math.min(...poly.map((p) => p[0]))) / 2 - 0.05; if (z > b) solid.pillow(s.spot(s.uz(z), belt - 0.27).elements[12] - 0.09, belt - 0.27, z, 0.08, 0.055, 0.5, top, { e: 0.5, fine: 0.5 }); }
  solid.mirror(from, start);
  // Level floors between z and z1 that reach the body on both sides: in front of the dashboard, and over the boot.
  const half = (z) => { const f = z > s.zF; const u = f || z < s.zR ? steps(f ? 0 : 2, f ? 1 : 3, 40).find((q) => s.at(q, 5.9)[2] < z) ?? 3 : s.uz(z); return Math.max(0.02, s.at(u, 5.9)[0] - 0.05); }; const shelf = (z, z1, y, o) => solid.sheet((u, v) => { const q = z + (z1 - z) * v; return [-u * half(q) * Math.sign(z1 - z), y, q]; }, [-1, 1], steps(0, 1, 6), o);
  if (t.cabin.dash) shelf(t.cabin.dash.z - 0.1, s.at(0, 5.9)[2] - 0.03, s.at(0, 5.98)[1] - 0.02, top); if (t.cabin.wall) return;
  const back = Math.min(...(t.cabin.rows.length ? t.cabin.rows : [-0.4])) - 0.28; const y = Math.min(belt, s.at(3, 5.98)[1]) - 0.035; shelf(back, s.at(3, 5.9)[2] + 0.05, y, cloth);
}

// What burns on the roof: the light bar of the police and the sign of a taxi. From far away they are plain boxes.
function lights(out, f, lod) {
  const { solid } = out; const near = !lod; const far = lod > 1; if (f.bar) lightBar(out, ...f.bar, 1.28 * (f.wide ?? 1), lod);
  if (f.sign) {
    const [y, z] = f.sign; const LAMP = { color: 0xdca428, rough: 0.35, kind: K.NIGHT }; if (far) { solid.box(0, y + 0.08, z, 0.54, 0.16, 0.18, 0, LAMP); return; } solid.box(0, y - 0.01, z, 0.6, 0.03, 0.24, 0.01, PLASTIC); solid.pillow(0, y + 0.085, z, 0.56, 0.17, 0.2, LAMP, { e: 0.3, fine: near ? 1 : 0.6 });
    for (const n of [1, -1]) solid.place(new THREE.Matrix4().makeRotationY(n > 0 ? 0 : Math.PI).setPosition(0, y + 0.088, z + n * 0.101), () => sticker(solid, 'taxi', 0.44, 0.11, { kind: K.SIGN, paint: 0 }, 0.001));
  }
}
