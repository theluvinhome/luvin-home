import { metres } from "./roomFit.js";

/**
 * WhatsApp message for "Ask on WhatsApp". The website shows no prices, so this is how a visitor
 * asks for one. The product's own message (set in /admin) wins over the default sentence. A chosen colour is appended on the detail page.
 * @param {{name?: string, whatsAppMessage?: string}} product
 * @param {string} [colour]
 * @param {{width: number, length: number} | {wall: number, depth: number} | null} [room] dining area, or the wall and depth for a sofa, in cm; only when the visitor set it
 */
export function askMessage(product, colour = "", room = null) {
  const name = String(product?.name ?? "").trim() || "product";
  const own = String(product?.whatsAppMessage ?? "").trim();
  const base = own ? own : `Hello Luvin Home, I would like to ask about the ${name}.`;
  const chosen = String(colour ?? "").trim();
  const parts = [base];
  if (chosen) parts.push(`I'm interested in the ${chosen} colour.`);
  if (room) {
    parts.push("wall" in room
      ? `My wall is ${metres(room.wall)} wide and the room is ${metres(room.depth)} deep.`
      : `My dining area is ${metres(room.width)} x ${metres(room.length)}.`);
  }
  return parts.join(" ");
}
