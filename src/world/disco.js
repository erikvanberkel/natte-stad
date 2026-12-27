// The inside of Disco De Dweil: one room with four walls, far outside the town. The game puts it in the place of the town while you are in there.
import { StaticWorld } from '../sim/collide.js';
import { S } from './surface.js';

// It is drawn in one place and solid in another, and both go by these measures. Everything is measured from its middle: wide from west to east, deep from north to south. yaw: the way something faces, and so where you stand to use it.
export const ROOM = {
  x: 800, z: 0, wide: 22, deep: 15, high: 5,
  floor: { x: 800, z: 0.5, wide: 8, deep: 8 },
  stage: { x: 800, z: -6, wide: 8, deep: 3, high: 0.45 },
  booth: { x: 793.6, z: -5.9, wide: 2.4, deep: 0.8, high: 1.1 }, // with room behind it for whoever plays the records
  bar: { x: 808.4, z: 0, wide: 0.8, deep: 6, high: 1.1 }, // one can get behind it on both sides
  seats: [{ x: 789.4, z: -0.6, wide: 0.8, deep: 5, high: 0.45 }, { x: 796.3, z: 7.1, wide: 3.4, deep: 0.8, high: 0.45 }, { x: 805.5, z: 7.1, wide: 5, deep: 0.8, high: 0.45 }],
  // The office is a corner behind two partitions, low enough for the camera to look over. The way in is where they do not meet.
  office: [{ x: 791.3, z: 3.5, wide: 4.7, deep: 0.1, high: 1.1 }, { x: 793.6, z: 6.4, wide: 0.1, deep: 2.2, high: 1.1 }],
  desk: { x: 789.4, z: 5.05, wide: 0.8, deep: 3, high: 0.75 }, till: { x: 789.5, z: 4.4, yaw: Math.PI / 2 }, phone: { x: 789.5, z: 5.9, yaw: Math.PI / 2 },
  door: { x: 800, z: 7.5, yaw: Math.PI },
};
const THICK = 1; // the walls, so that nobody gets through at a run

const within = (q, x, z) => Math.abs(x - q.x) <= q.wide / 2 && Math.abs(z - q.z) <= q.deep / 2;
const box = (x0, x1, z0, z1, top, kind) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, yaw: 0, top, kind });
const [WEST, EAST, NORTH, SOUTH] = [ROOM.x - ROOM.wide / 2, ROOM.x + ROOM.wide / 2, ROOM.z - ROOM.deep / 2, ROOM.z + ROOM.deep / 2];
// What stands against a wall is solid into that wall: whoever jumps on it has to slide off on this side.
function solid({ x, z, wide, deep, high }) {
  let [x0, x1, z0, z1] = [x - wide / 2, x + wide / 2, z - deep / 2, z + deep / 2]; if (x0 < WEST + 0.01) x0 -= THICK; if (x1 > EAST - 0.01) x1 += THICK; if (z0 < NORTH + 0.01) z0 -= THICK; if (z1 > SOUTH - 0.01) z1 += THICK; return box(x0, x1, z0, z1, high, 'furniture');
}

// What stands in for the town: whatever anybody asks a city while you are inside, and what is solid.
export function indoors() {
  const { high, stage, booth, bar, desk, office, seats } = ROOM; const height = (px, pz) => (within(stage, px, pz) ? stage.high : 0);
  const [w, e, n, s] = [WEST - THICK, EAST + THICK, NORTH - THICK, SOUTH + THICK]; const walls = [[w, WEST, n, s], [EAST, e, n, s], [w, e, n, NORTH], [w, e, SOUTH, s]].map((b) => box(...b, high, 'building'));
  const city = {
    footHeight: height, groundHeight: height, floorUnder: height, isWater: () => false, wet: { at: () => -99 }, // nowhere near any water
    surface: (px, pz) => (!within(ROOM, px, pz) ? S.BUILDING : height(px, pz) ? S.BRIDGE : S.PLAZA), // the stage sounds like planks
    lineOfSight: () => true, routePoints: (x0, z0, x1, z1) => [{ x: x1, z: z1, side: 0 }], walks: [], umbrellas: [],
  };
  return { city, world: new StaticWorld([...walls, ...[booth, bar, desk, ...office, ...seats].map(solid)]) };
}
