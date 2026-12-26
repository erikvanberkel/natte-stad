// Where people touch their vehicles, in metres from its middle on the ground: +x is the left-hand side, +z the nose.
// Vehicles are built around these numbers and people are posed on them, so change them here for both.

// Hips of the driver, how far the back rest leans (radians), and the steering wheel: centre, radius and tilt from upright.
// handle: how far ahead and how high that of the front door is; step: the same of what one climbs up by, if the cab is that high.
export const SEATS = {
  hatch: { x: 0.35, y: 0.55, z: -0.18, recline: 0.3, wheel: [0.35, 0.93, 0.36], rim: 0.18, tilt: 0.45, handle: [-0.42, 0.8] },
  sedan: { x: 0.38, y: 0.47, z: -0.12, recline: 0.38, wheel: [0.38, 0.84, 0.44], rim: 0.18, tilt: 0.42, handle: [-0.18, 0.79] },
  estate: { x: 0.38, y: 0.48, z: -0.08, recline: 0.36, wheel: [0.38, 0.85, 0.48], rim: 0.18, tilt: 0.42, handle: [-0.13, 0.79] },
  suv: { x: 0.41, y: 0.78, z: -0.1, recline: 0.28, wheel: [0.41, 1.16, 0.45], rim: 0.19, tilt: 0.5, handle: [-0.16, 1.02] },
  sport: { x: 0.38, y: 0.32, z: -0.3, recline: 0.55, wheel: [0.38, 0.68, 0.3], rim: 0.17, tilt: 0.35, handle: [-0.5, 0.66] },
  taxi: { x: 0.38, y: 0.47, z: -0.12, recline: 0.38, wheel: [0.38, 0.84, 0.44], rim: 0.18, tilt: 0.42, handle: [-0.18, 0.79] },
  limo: { x: 0.4, y: 0.48, z: 0.42, recline: 0.38, wheel: [0.4, 0.85, 0.98], rim: 0.18, tilt: 0.42, handle: [0.34, 0.79] },
  wacht: { x: 0.38, y: 0.48, z: -0.08, recline: 0.34, wheel: [0.38, 0.85, 0.48], rim: 0.18, tilt: 0.42, handle: [-0.13, 0.79] },
  van: { x: 0.52, y: 0.98, z: 0.98, recline: 0.15, wheel: [0.52, 1.36, 1.5], rim: 0.21, tilt: 0.85, handle: [0.74, 1.12] },
  wachtbus: { x: 0.54, y: 1.02, z: 1.06, recline: 0.15, wheel: [0.54, 1.4, 1.58], rim: 0.21, tilt: 0.85, handle: [0.78, 1.24] },
  truck: { x: 0.62, y: 1.42, z: 2.35, recline: 0.12, wheel: [0.62, 1.8, 2.88], rim: 0.24, tilt: 0.95, handle: [2.1, 1.36], step: [3.16, 0.62] },
  spuit: { x: 0.62, y: 1.42, z: 2.45, recline: 0.12, wheel: [0.62, 1.8, 2.98], rim: 0.24, tilt: 0.95, handle: [2.2, 1.36], step: [3.26, 0.62] },
};

// Top of the saddle, middle of the cranks and their length, the left grip, and the steering axis at grip height.
export const BIKES = {
  fiets: { saddle: [0, 1.0, -0.32], crank: [0, 0.36, 0], arm: 0.165, grip: [0.28, 1.06, 0.2], axis: 0.38 },
  bakfiets: { saddle: [0, 1.0, -0.32], crank: [0, 0.36, 0], arm: 0.165, grip: [0.28, 1.06, 0.12], axis: 0.28 },
};
export const GEAR = 0.315; // turns of the pedals for one of the wheels
// Middle of a pedal while the wheels have turned `spin` radians. side: 1 is left, -1 is right.
export function pedal(type, spin, side) {
  const b = BIKES[type]; const a = spin * GEAR + (side > 0 ? 0 : Math.PI);
  return [side * 0.12, b.crank[1] + Math.cos(a) * b.arm, b.crank[2] + Math.sin(a) * b.arm];
}
// Middle of a handlebar grip while steering `steer` radians to the right, as in v.steerAngle.
export function grip(type, steer, side) {
  const b = BIKES[type]; const s = Math.sin(-steer); const c = Math.cos(steer); const x = side * b.grip[0]; const z = b.grip[2] - b.axis;
  return [x * c + z * s, b.grip[1], b.axis - x * s + z * c];
}
