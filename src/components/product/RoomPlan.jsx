import { metres, roomFit } from "../../lib/roomFit";

const CX = 270;
const CY = 220;

/**
 * The room from above, to scale. Text is larger on phones, where the drawing is shown smaller.
 * `closeUp` (the homepage) fills the drawing with this one room and writes the table's size on it.
 */
export default function RoomPlan({ table, room, closeUp = false }) {
  const fit = roomFit(table, room);
  const long = Math.max(table.length, table.width);
  const short = Math.min(table.length, table.width);
  const x = CX - room.width / 2;
  const y = CY - room.length / 2;
  const chairsPerSide = Math.max(1, Math.floor(long / 60));
  const gap = long / chairsPerSide;
  const chairs = Array.from({ length: chairsPerSide }, (_, index) => (index - (chairsPerSide - 1) / 2) * gap);
  // When the table is turned its chairs sit left and right, so the side line runs near the table's end instead.
  const sideY = fit.turned ? CY + fit.down / 2 - 5 : CY;

  return (
    <svg
      viewBox={closeUp ? `${x - 4} ${y - 4} ${room.width + 8} ${room.length + 8}` : "0 0 540 440"}
      role="img"
      aria-label={`Top view, to scale: ${metres(room.width)} by ${metres(room.length)} room with the table in the centre`}
      className={`block h-auto w-full font-sans ${closeUp ? "text-[13px] lg:text-[11.5px]" : "order-first text-[25px] lg:order-none lg:text-[17px]"}`}
    >
      <rect x={x} y={y} width={room.width} height={room.length} className={`${closeUp ? "fill-form-card" : "fill-cream"} stroke-cocoa`} strokeWidth={closeUp ? 3 : 4} />
      <g transform={`translate(${CX} ${CY}) rotate(${fit.turned ? 90 : 0})`}>
        {chairs.flatMap((offset) => [-1, 1].map((edge) => (
          <rect key={`${offset}${edge}`} x={offset - 21.5} y={edge * (short / 2 + 12) - 22} width="43" height="44" rx="9" className="fill-umber" />
        )))}
        <rect x={-long / 2} y={-short / 2} width={long} height={short} rx="3" className="fill-white stroke-cocoa" strokeWidth="1.5" />
      </g>
      {closeUp && <text x={CX} y={CY} dy=".35em" textAnchor="middle" className="fill-cocoa">{table.length} × {table.width} cm</text>}
      {fit.level !== "none" && (
        <>
          <path
            d={`M${x + 3} ${sideY}H${CX - fit.across / 2 - 2}M${CX} ${y + 3}V${CY - fit.down / 2 - 2}`}
            className="fill-none stroke-clay-strong" strokeWidth="1.5" strokeDasharray="4 4"
          />
          <g className={`fill-cocoa ${closeUp ? "stroke-form-card" : "stroke-cream"}`} strokeWidth={closeUp ? 3 : 5} paintOrder="stroke">
            <text x={x + (room.width - fit.across) / 4} y={sideY} dy={fit.turned ? "1.1em" : "-.45em"} textAnchor="middle">{fit.side}{closeUp && " cm"}</text>
            <text x={CX + 8} y={y + (room.length - fit.down) / 4} dy=".35em">{fit.end} cm</text>
          </g>
        </>
      )}
    </svg>
  );
}
