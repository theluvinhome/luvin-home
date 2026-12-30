/**
 * The "room" hero: one wide photo with product names on it. A tag is stored as {productId, x, y}, where x and y
 * are percentages of the whole photo. The page crops the photo to its frame, so the same tag lands elsewhere on
 * a phone than on a computer; this works out where, and whether it is still in view.
 */
export const MAX_HERO_TAGS = 3;

const EDGE = 20; // a dot closer than this to the frame's edge counts as cropped away
const LABEL_GAP = 40; // dot, gap and page margin beside a label
const ROOMY_LABEL = 230;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** A click on the photo as tag percentages, with one decimal. */
export function tagPosition(click, box) {
  const percent = (value) => Math.round(clamp(value, 0, 1) * 1000) / 10;
  return { x: percent((click.x - box.left) / box.width), y: percent((click.y - box.top) / box.height) };
}

/**
 * How the photo covers its frame, as `object-fit: cover` does. A photo wider than the frame is shifted so that
 * `focusX` (the first tag) stays near the middle.
 * @param {{width: number, height: number}} frame
 * @param {number} ratio the photo's width divided by its height
 * @param {number} focusX percentage of the photo's width
 */
export function coverPhoto(frame, ratio, focusX) {
  const width = Math.max(frame.width, frame.height * ratio);
  const height = width / ratio;
  return {
    width,
    height,
    left: clamp(frame.width / 2 - (focusX / 100) * width, frame.width - width, 0),
    top: (frame.height - height) * 0.6,
  };
}

/** Where a tag sits in the frame and on which side its label has room, or null when it is cropped away. */
export function placeTag(tag, photo, frame) {
  const left = photo.left + (tag.x / 100) * photo.width;
  const top = photo.top + (tag.y / 100) * photo.height;
  if (left < EDGE || left > frame.width - EDGE || top < EDGE || top > frame.height - EDGE) return null;
  const right = frame.width - left;
  const labelSide = right >= ROOMY_LABEL || right >= left ? "right" : "left";
  return { left, top, labelSide, labelWidth: Math.floor((labelSide === "right" ? right : left) - LABEL_GAP) };
}
