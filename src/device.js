// What the game is played on. Only where the first choice of picture and the use of memory depend on it: the controls follow the hands.
// coarse: the main pointer is a finger; touches: how many at once; apple: Safari's own sign of an iPhone, iPad or Mac; width, height: of the screen.
export function deviceOf({ coarse, touches, apple, width, height }) {
  if (!coarse && !(apple && touches > 1)) return 'computer'; // an iPad with a trackpad says its main pointer is a mouse, but no Mac takes several fingers
  return Math.min(width, height) < 600 ? 'phone' : 'tablet';
}
export const firstQuality = (device) => ({ phone: 'low', tablet: 'medium' })[device] ?? 'high';
// Asks the browser.
export const facts = () => ({ coarse: matchMedia('(pointer: coarse)').matches, touches: navigator.maxTouchPoints ?? 0, apple: 'standalone' in navigator, width: screen.width, height: screen.height });
