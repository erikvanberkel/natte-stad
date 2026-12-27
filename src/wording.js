// What a text says to somebody who plays with fingers. Only what is shown changes: a spoken line is still found by its own words.
const SWAPS = [
  ['Hold Shift to pedal harder.', 'Push the stick all the way to pedal harder.'],
  ['Hold the right mouse button to aim, left to celebrate.', 'Hold the button to aim, let go to celebrate.'],
  ['Left mouse button: the next line.', 'The joke button: the next line.'],
  ['W/S trolley · A/D sideways · Space up · Shift down · E grab', 'Stick: trolley and sideways · Buttons: hook up, hook down, grab'],
];
export const forFingers = (t) => SWAPS.reduce((s, [a, b]) => s.replace(a, b), t).replace(/ \([A-Z]\)/, '');
