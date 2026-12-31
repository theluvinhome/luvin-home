const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * How the photo covers its frame, as `object-fit: cover` does. A photo wider than the frame is shifted so that
 * `focusX` stays near the middle.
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
