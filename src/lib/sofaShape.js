/** Simple sofa proportions shared by the side views and the room plan, in centimetres. */
export function sofaShape({ width }) {
  const arm = Math.min(24, width * 0.2);
  const inner = width - 2 * arm;
  // One cushion for about every 60 cm between the armrests.
  const cushions = Math.max(1, Math.round(inner / 60));
  return { arm, inner, cushions, cushionWidth: inner / cushions };
}

export const SOFA_FILL = "fill-[#CDB193] stroke-cocoa";
