/**
 * The ERP sends colour names only. These are the matching tones, taken from the product photos.
 * A name that is not here shows without a dot, so a new colour never shows a wrong tone.
 */
const SWATCHES = {
  "burnt terracotta": "#A9553A",
  "carrara white marble": "#F4EFE7",
  "charcoal grey": "#4A484B",
  "olive moss": "#7A8060",
  "sand beige": "#CDB193",
  "stone grey": "#77757A",
  terracotta: "#B4614A",
};

export const colourSwatch = (name) => SWATCHES[String(name ?? "").trim().toLowerCase()] || null;
