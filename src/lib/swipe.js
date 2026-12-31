const MIN_DISTANCE = 40;

/**
 * Which way a finger or mouse drag asks to go: 1 is the next photo, -1 the previous one, 0 is not a swipe
 * (too short, or more up-and-down than sideways).
 * @param {{x: number, y: number}} start
 * @param {{x: number, y: number}} end
 */
export function swipeStep(start, end) {
  const across = end.x - start.x;
  if (Math.abs(across) < MIN_DISTANCE || Math.abs(across) <= Math.abs(end.y - start.y)) return 0;
  return across < 0 ? 1 : -1;
}
