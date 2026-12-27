// The town plan, drawn by hand: the river, the junctions, the streets that curve between them and what stands where.
// x runs east, z runs south, in metres.

// Banks of the river as [x, z]. The terminal's quay, between -405 and -170 on the south side, is dead straight.
export const BANKS = {
  north: [[-600, -90], [-430, -84], [-330, -72], [-230, -64], [-120, -68], [-40, -70], [60, -70], [120, -77], [190, -92], [270, -98], [350, -84], [420, -62], [500, -50], [600, -44]],
  south: [[-600, 42], [-470, 52], [-436, 60], [-417, 62], [-412, 70], [-400, 70], [-300, 70], [-170, 70], [-60, 70], [60, 70], [120, 63], [200, 52], [280, 49], [350, 58], [420, 78], [500, 100], [600, 114]],
};

// Junctions. North of the river: q along the quay, h on the high street, i and j on either side of the canal, k on the station
// ring, e on the star, m on the outer ring. South of it everything starts with s, except the four on the round green (r).
export const JUNCTIONS = {
  qa: [-430, -106], qb: [-334, -93], qc: [-300, -90], qd: [-198, -85], qe: [-92, -90], qf: [40, -92], qg: [132, -103], qh: [226, -119], qi: [344, -112],
  ha: [-451, -178], hb: [-329, -150], hc: [-295.5, -154], hd: [-198, -178], he: [-84, -184], hf: [45, -182], hg: [110, -201],
  ia: [-291, -231], ib: [-213, -273], ic: [-126, -286], ja: [-262, -207], jb: [-203, -239], jc: [-117, -251],
  tw: [27, -262], te: [18, -304],
  e1: [169, -220.9], e2: [220.4, -188.2], e3: [263.6, -222.5], e4: [257, -266.7], e5: [217.7, -288], e6: [172.7, -263],
  y1: [340, -200], y2: [326, -308], x1: [425, -206], x2: [404, -352],
  kb: [-236, -358], ka: [-100, -372], kc: [50, -374], ke: [226, -374],
  ma: [-268, -438], mb: [-86, -471], mc: [56, -466], me: [214, -470], mw: [-396, -340],
  sa: [-432, 86], sc: [-442, 292], sx: [-290, 298], sf: [-146, 294], sd: [-150, 92], se: [-154, 190], sg2: [-143, 340], st: [-136, 404], sv: [-120, 477], ss: [-404, 404], d1: [-262, 380], d2: [-203, 373], sw: [-196, 481],
  so: [-34, 91], sm: [-80, 204], sg: [40, 92], sk: [40, 188], sp: [54, 290], sq: [43, 392], sy: [34, 468],
  rn: [-62.5, 250.2], re: [-6.2, 297.5], rs: [-23.2, 340.6], rw: [-105.1, 324],
  sh: [114, 86], sl: [228, 199], sn: [188, 280], sr: [160, 384], s1: [184, 480], si: [300, 88], sj: [302, 188], s2: [330, 272], s3: [448, 296], s4: [440, 204],
};

// Kinds of street: half the width between the kerbs, the pavement beside it, and how far right of the middle cars and bicycles keep.
export const KINDS = {
  tram: { half: 9.6, walk: 4.6, lane: 5.45, bike: 8.55 },
  main: { half: 6.2, walk: 4, lane: 2.1, bike: 5.15 },
  small: { half: 5, walk: 3.2, lane: 1.95, bike: 4.2 },
  track: { half: 6, walk: 3, lane: 0, bike: 0 }, // where only trams go
};
// Streets run smoothly through junctions (by name) and bends (as [x, z]). A circle is a roundabout: [x, z, radius] and its junctions.
// label: how far along the street its name stands on the map, from 0 to 1.
export const STREETS = [
  { name: 'Regenboulevard', kind: 'tram', line: [[52, -502], [54, -486], 'mc', [60, -420], 'kc', [32, -340], 'te', 'tw', [36, -222], 'hf', [44, -136], 'qf', [40, -74], [40, 0], [40, 74], 'sg', [37, 140], 'sk', [50, 240], 'sp', [52, 340], 'sq', [36, 430], 'sy', [31, 488], [30, 508]] },
  { name: 'Natte Kade', kind: 'main', label: 0.12, line: ['qa', [-384, -100], 'qb', 'qc', [-250, -86], 'qd', [-144, -87], 'qe', [-26, -91], 'qf', [90, -96], 'qg', [180, -112], 'qh', [290, -121], 'qi', [388, -122], [416, -158], 'x1', [430, -270], 'x2', [366, -412], [300, -456], 'me', [130, -472], 'mc', [-16, -468], 'mb', [-180, -462], 'ma', [-340, -396], 'mw', [-440, -262], 'ha', 'qa'] },
  { name: 'Hoogstraat', kind: 'main', line: ['ha', [-388, -160], 'hb', 'hc', [-246, -166], 'hd', [-142, -181], 'he', [-20, -186], 'hf', 'hg', 'e1'] },
  { name: 'Druppelgracht', kind: 'small', line: ['qb', [-334, -120], 'hb', [-314, -196], 'ia', [-255, -256], 'ib', [-168, -282], 'ic'] },
  { name: 'Kaasgracht', kind: 'small', line: ['qc', [-300, -122], 'hc', [-283, -184], 'ja', [-234, -226], 'jb', [-160, -247], 'jc'] },
  { name: 'Parklaan', kind: 'small', line: ['ja', 'ia', [-338, -278], 'mw'] },
  { name: 'Regenjassteeg', kind: 'small', line: ['qd', [-188, -130], 'hd', [-196, -210], 'jb', 'ib', [-228, -318], 'kb', [-256, -400], 'ma'] },
  { name: 'Plensweg', kind: 'main', line: ['qe', [-98, -138], 'he', [-98, -218], 'jc', 'ic', [-124, -330], 'ka', [-84, -420], 'mb'] },
  { name: 'Miezerstraat', kind: 'main', line: ['ic', [-74, -284], [-20, -270], 'tw'] },
  { name: 'Stationssingel', kind: 'main', line: ['kb', [-170, -372], 'ka', [-24, -371], 'kc', [140, -380], 'ke', [286, -350], 'y2', [348, -256], 'y1', [336, -154], 'qi'] },
  { name: 'Sterplein', kind: 'small', circle: [216, -238, 50], at: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'] },
  { name: 'Hagelstraat', kind: 'main', line: ['te', [92, -296], 'e6'] },
  { name: 'Moesson', kind: 'small', line: ['qg', [118, -150], 'hg'] },
  { name: 'Mistweg', kind: 'main', line: ['qh', [230, -152], 'e2'] },
  { name: 'Buiweg', kind: 'small', line: ['e3', [302, -206], 'y1', [384, -206], 'x1'] },
  { name: 'Zonderzon', kind: 'small', line: ['e4', [290, -292], 'y2', [368, -324], 'x2'] },
  { name: 'Noordenwind', kind: 'main', line: ['e5', [216, -330], 'ke', [230, -424], 'me'] },
  { name: 'Zuidersingel', kind: 'main', line: ['qa', [-430, -85], [-430, -11], [-430, 63], 'sa', [-440, 140], [-450, 220], 'sc', [-434, 350], 'ss', [-350, 450], [-272, 478], 'sw', 'sv', [-40, 468], 'sy', [104, 476], 's1', [290, 494], [380, 478], [438, 410], 's3', 's4', [436, 146], [404, 102], [350, 91], 'si', [204, 78], 'sh', [78, 90], 'sg', 'so', [-96, 90], 'sd'] },
  { name: 'Kranenweg', kind: 'main', line: ['sc', [-364, 302], 'sx', [-218, 296], 'sf'] },
  { name: 'Ketelweg', kind: 'main', line: ['sd', [-157, 140], 'se', [-149, 242], 'sf', 'sg2', 'st', 'sv'] },
  { name: 'Oude Dijk', kind: 'small', line: ['st', [-170, 380], 'd2', 'd1', [-326, 402], 'ss'] },
  { name: 'Kabelstraat', kind: 'small', line: ['sx', [-286, 338], 'd1'] },
  { name: 'Touwbaan', kind: 'small', line: ['d2', [-210, 424], 'sw'] },
  { name: 'Nieuwe Kopstraat', kind: 'small', line: ['so', [-50, 146], 'sm', 'rn'] },
  { name: 'Laagstraat', kind: 'main', line: ['se', [-118, 200], 'sm', [-20, 198], 'sk', [106, 188], [170, 196], 'sl', 'sj', [372, 188], 's4'] },
  { name: 'Rondeel', kind: 'small', circle: [-58, 302, 52], at: ['rn', 're', 'rs', 'rw'] },
  { name: 'Westerpad', kind: 'small', line: ['sg2', 'rw'] },
  { name: 'Oosterpad', kind: 'small', line: ['re', [24, 294], 'sp'] },
  { name: 'Zuiderpad', kind: 'small', line: ['rs', [8, 376], 'sq'] },
  { name: 'Stadionweg', kind: 'main', line: ['sp', [120, 288], 'sn', [260, 270], 's2', [392, 280], 's3'] },
  { name: 'Kopdwarsstraat', kind: 'main', line: ['sh', [150, 136], 'sl', [220, 240], 'sn', [160, 330], 'sr', [164, 440], 's1'] },
  { name: 'Loodsweg', kind: 'small', line: ['sq', [100, 384], 'sr'] },
  { name: 'Lekstraat', kind: 'main', line: ['si', [306, 138], 'sj', [312, 232], 's2'] },
];
// The tram keeps to its boulevard and dives into a tunnel at either end. Stops are places near the line.
// deck: the platforms lie between the trams, whose side passes 3.0 m from the middle of the street, and the lorries, which keep 3.97 m from it.
export const TRAM = { offset: 1.75, deck: [3.12, 3.87], ramp: 1.1, stops: [[58, -424], [36, -224], [43, -118], [39, 122], [50, 246], [40, 428]] };
// Bridges run north to south: middle, half the width, and how far the slopes reach.
// half: from the middle to the kerb; deck: to the railing, with the footway in between.
export const BRIDGES = [{ kind: 'cableBridge', x: 40, z: 0, half: 9.6, deck: 12.4, reach: 74 }, { kind: 'archBridge', x: -430, z: -11, half: 6.2, deck: 9, reach: 74 }];

// What stands in the blocks: [x, z, kind], with a point somewhere inside the block.
export const BLOCKS = [
  [-19, -419, 'station'], [144, -423, 'oud'], [-174, -416, 'oud'], [309, -400, 'haven'], [-310, -340, 'park'], [131, -340, 'centrum'], [-174, -327, 'oud'], [-42, -324, 'centrum'], [263, -319, 'oud'],
  [383, -271, 'oud'], [-376, -226, 'spriet'], [306, -245, 'oud'], [93, -247, 'markt'], [216, -238, 'ster'], [-43, -233, 'centrum'], [-147, -214, 'oud'], [-240, -195, 'kerk'], [283, -165, 'oud'], [175, -155, 'dobbel'],
  [378, -163, 'oud'], [87, -142, 'centrum'], [-28, -138, 'centrum'], [-143, -136, 'oud'], [-242, -128, 'oud'], [-390, -133, 'oud'],
  [-316, -121, 'gracht'], [-300, -188, 'gracht'], [-246, -238, 'gracht'], [-165, -265, 'gracht'],
  [221, 131, 'kop'], [110, 151, 'kop'], [-99, 142, 'kop'], [-17, 152, 'kop'], [370, 144, 'depot'], [379, 236, 'haven'], [134, 236, 'zuid'], [265, 238, 'zuid'], [-8, 240, 'zuid'], [-116, 259, 'zuid'],
  [-58, 302, 'rondeel'], [301, 379, 'teil'], [112, 336, 'zuid'], [17, 338, 'zuid'], [-355, 350, 'haven'], [-211, 340, 'haven'], [-59, 402, 'zuid'], [-283, 428, 'zuid'], [-170, 429, 'zuid'], [107, 432, 'zuid'],
];

export const POI = {
  home: { x: -100, z: 77, yaw: 0, name: "Sjaan's houseboat" },
  snackbar: { x: 68, z: 204, yaw: Math.PI, name: 'De Vette Meeuw' },
  workshop: { x: -117, z: -105, yaw: 0, name: "Fenna's workshop" },
  tower: { x: 80, z: 104, yaw: Math.PI, name: 'HavenBrein HQ' },
  depot: { x: 360, z: 140, yaw: Math.PI, name: 'Fireworks depot' },
  crane: { x: -262, z: 97, yaw: 0, name: 'Crane 12' },
  hospital: { x: 84, z: -309.5, yaw: 0, name: 'Sint-Druppel hospital' },
  police: { x: -142, z: -194, yaw: 0, name: 'Stadswacht station' },
  dropEast: { x: 332, z: -122.5, yaw: 0, name: 'Old East' },
  station: { x: -22, z: -379, yaw: 0, name: 'Natte Stad Centraal' },
  theatre: { x: -40, z: -193.8, yaw: 0, name: 'Theater De Goot' },
  market: { x: 92, z: -287.5, yaw: 0, name: 'the market' },
  dweil: { x: 84.8, z: 178.6, yaw: 0, name: 'Disco De Dweil' },
};
// HavenBrein's four sensor masts, on corners south of the river.
export const MASTS = [[258, 66], [-46, 79], [-138, 306], [34, 284]];
export const CRANE = { x: -270, z: 83, legs: 9, reach: -52, back: 104 };
// What follows is drawn in one place and solid in another, and both go by these measures.
// The front of the theatre, against the wall of a house: width, how far it stands out, height, and how far its awning reaches.
export const THEATRE = { wide: 8.4, deep: 0.5, high: 4.9, awning: 2.2 };
// The front of the disco, in the same way.
export const DISCO = { wide: 8.4, deep: 0.5, high: 4.9 };
// The boats: length and width, and where along the hull the gangway comes aboard. An ark is a house on a tray. The ship is measured from its middle: stern, foredeck and gangway.
export const HULLS = { ark: { long: 17, wide: 5.4, gate: -1.28 }, barge: { long: 19.2, wide: 5, gate: -7.2 } };
export const SHIP = { x: -361, z: 50, wide: 18, stern: -52, fore: 38.6, gate: -33 };
// The mouth of the tram tunnel, measured from the end of the line: half its width inside and outside, its front, how far one sees into it, and its back.
export const TUNNEL = { inner: 6, outer: 7.2, front: -8, seen: 8, end: 18.5 };
// Half the width of the market hall at the foot of its vault, where it is dry.
export const HALL = 20.4;
