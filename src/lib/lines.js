/** A list as text, one item per line. */
export const toLines = (value) => (Array.isArray(value) ? value.join("\n") : "");

/**
 * Text back to a list, one item per line. Runs on every key press, so it keeps spaces and
 * empty lines as typed; the API trims the items and drops empty ones when saving.
 */
export const fromLines = (value) => value.split("\n");
