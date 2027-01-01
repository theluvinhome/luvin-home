import { isListed, landscapeFirst, landscapeFromUrl } from "./homeProducts.js";

/**
 * Room check for rectangular tables and for sofas against a wall. All sizes in centimetres.
 * The two limits are general guides, approved by the owner for both: change them here only.
 */
export const PULL_OUT_CHAIR_CM = 75;
export const WALK_PAST_CM = 90;

/** The dining area the room check starts with. */
export const DEFAULT_ROOM = { width: 300, length: 270 };

/** The living room the sofa check starts with: the wall behind the sofa, and the distance to the opposite side. */
export const DEFAULT_LIVING_ROOM = { wall: 350, depth: 300 };

/** 270 -> "2.7 m" */
export const metres = (cm) => `${(cm / 100).toFixed(1)} m`;

const allUsable = (...values) => values.every((value) => Number.isFinite(value) && value > 0);

/** How the space people need compares with the two limits. */
const levelFor = (space) => (space <= 0 ? "none" : space < PULL_OUT_CHAIR_CM ? "tight" : space < WALK_PAST_CM ? "fits" : "comfortable");

/** The stored table size when all three numbers are usable, else null. */
export function usableTableSize(product) {
  const { length, width, height } = product?.tableSize || {};
  return allUsable(length, width, height) ? { length, width, height } : null;
}

/** The stored sofa size when all three numbers are usable, else null. */
export function usableSofaSize(product) {
  const { kind, width, depth, height } = product?.sofaSize || {};
  return allUsable(width, depth, height) ? { kind: kind === "armchair" ? "armchair" : "sofa", width, depth, height } : null;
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
  return { turned, across, down, side, end, tightest, level: levelFor(tightest) };
}

/**
 * Places the sofa in the middle of the wall, its back against it. The space in front decides the level.
 * @param {{width: number, depth: number}} sofa
 * @param {{wall: number, depth: number}} room
 */
export function sofaFit(sofa, room) {
  // Rounded down like the table check; the overshoot is rounded up for the same reason.
  const side = Math.floor((room.wall - sofa.width) / 2);
  const front = Math.floor(room.depth - sofa.depth);
  const over = Math.ceil(sofa.width - room.wall);
  return { side, front, over, level: over > 0 ? "wide" : levelFor(front) };
}

/** The widest other sofa of the same category that does fit the wall, else null. */
export function sofaForWall(products, product, wall) {
  const category = product.collection?.slug;
  if (!category) return null;
  return products
    .filter((item) => item !== product && isListed(item) && item.collection?.slug === category)
    .map((item) => ({ product: item, size: usableSofaSize(item) }))
    .filter(({ size }) => size && size.width <= wall)
    .sort((a, b) => b.size.width - a.size.width)[0] || null;
}

export const MAX_FIT_PIECES = 6;

/** The homepage's choices: every listed product with a complete size, in the order of the product cards. */
export function fitPieces(products) {
  const sized = products
    .filter((product) => isListed(product) && (usableTableSize(product) || usableSofaSize(product)))
    .sort((a, b) => (a.displayOrder ?? 100) - (b.displayOrder ?? 100));
  return landscapeFirst(sized, (product) => landscapeFromUrl(product.mainImage)).slice(0, MAX_FIT_PIECES).map((product) => {
    const table = usableTableSize(product);
    return { product, table, sofa: table ? null : usableSofaSize(product) };
  });
}

/** The answer for a table as [title, detail], from roomFit. */
export function tableVerdict({ level, tightest }) {
  const space = `About ${tightest} cm on the tightest side.`;
  if (level === "none") return ["It will not fit", "The table is too large for this space. Ask us about other sizes."];
  if (level === "tight") return ["It will feel tight", `${space} Placing the table against a wall may work better. Ask us before you order.`];
  if (level === "fits") return ["It fits", `${space} That is enough to pull out a chair, with less room to walk behind it.`];
  return ["It fits comfortably", `${space} People can walk past while others are seated.`];
}

/** The answer for a sofa as [title, detail], from sofaFit. */
export function sofaVerdict({ kind, width, depth }, { level, side, front, over }) {
  if (level === "wide") return ["It is too wide for this wall", `The ${kind} is ${width} cm wide, ${over} cm more than your wall.`];
  if (level === "none") return ["It is too deep for this room", `The ${kind} is ${depth} cm deep, which leaves no space in front.`];
  const space = side > 0 ? `About ${side} cm is left on each side and ${front} cm in front.` : `It fills the whole wall, with ${front} cm in front.`;
  if (level === "tight") return ["It will feel tight", `${space} That is little room to walk past. Ask us before you order.`];
  if (level === "fits") return ["It fits", `${space} One person can walk past, with little room for a coffee table.`];
  return ["It fits comfortably", `${space} People can walk past while others are seated.`];
}
