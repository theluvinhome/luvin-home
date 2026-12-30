/**
 * Room check for rectangular tables. All sizes in centimetres.
 * The two limits are general guides, approved by the owner: change them here only.
 */
export const PULL_OUT_CHAIR_CM = 75;
export const WALK_PAST_CM = 90;

/** The dining area the room check starts with. */
export const DEFAULT_ROOM = { width: 300, length: 270 };

/** 270 -> "2.7 m" */
export const metres = (cm) => `${(cm / 100).toFixed(1)} m`;

/** The stored table size when all three numbers are usable, else null. */
export function usableTableSize(product) {
  const { length, width, height } = product?.tableSize || {};
  return [length, width, height].every((value) => Number.isFinite(value) && value > 0) ? { length, width, height } : null;
}

/**
 * Centres the table in the room, its long side along the room's long side.
 * @param {{length: number, width: number}} table
 * @param {{width: number, length: number}} room
 */
export function roomFit(table, room) {
  const long = Math.max(table.length, table.width);
  const short = Math.min(table.length, table.width);
  const turned = room.length > room.width;
  const across = turned ? short : long;
  const down = turned ? long : short;
  // Rounded down, so the space shown is never more than the space there is.
  const side = Math.floor((room.width - across) / 2);
  const end = Math.floor((room.length - down) / 2);
  const tightest = Math.min(side, end);
  const level = tightest <= 0 ? "none" : tightest < PULL_OUT_CHAIR_CM ? "tight" : tightest < WALK_PAST_CM ? "fits" : "comfortable";
  return { turned, across, down, side, end, tightest, level };
}
