import { metres, roomFit } from "../../lib/roomFit";
import TableDimensions from "./TableDimensions";

const DEFAULT_ROOM = { width: 300, length: 270 };
const LIMITS = { width: [180, 500], length: [180, 400] };
const CX = 270;
const CY = 220;

function verdict({ level, tightest }) {
  const space = `About ${tightest} cm on the tightest side.`;
  if (level === "none") return ["It will not fit", "The table is too large for this space. Ask us about other sizes."];
  if (level === "tight") return ["It will feel tight", `${space} Placing the table against a wall may work better. Ask us before you order.`];
  if (level === "fits") return ["It fits", `${space} That is enough to pull out a chair, with less room to walk behind it.`];
  return ["It fits comfortably", `${space} People can walk past while others are seated.`];
}

/** The room from above, to scale. Text is larger on phones, where the drawing is shown smaller. */
function Plan({ table, room, fit }) {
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
      viewBox="0 0 540 440"
      role="img"
      aria-label={`Top view, to scale: ${metres(room.width)} by ${metres(room.length)} room with the table in the centre`}
      className="order-first block h-auto w-full font-sans text-[25px] lg:order-none lg:text-[17px]"
    >
      <rect x={x} y={y} width={room.width} height={room.length} className="fill-cream stroke-cocoa" strokeWidth="4" />
      <g transform={`translate(${CX} ${CY}) rotate(${fit.turned ? 90 : 0})`}>
        {chairs.flatMap((offset) => [-1, 1].map((edge) => (
          <rect key={`${offset}${edge}`} x={offset - 21.5} y={edge * (short / 2 + 12) - 22} width="43" height="44" rx="9" className="fill-umber" />
        )))}
        <rect x={-long / 2} y={-short / 2} width={long} height={short} rx="3" className="fill-white stroke-cocoa" strokeWidth="1.5" />
      </g>
      {fit.level !== "none" && (
        <>
          <path
            d={`M${x + 3} ${sideY}H${CX - fit.across / 2 - 2}M${CX} ${y + 3}V${CY - fit.down / 2 - 2}`}
            className="fill-none stroke-clay-strong" strokeWidth="1.5" strokeDasharray="4 4"
          />
          <g className="fill-cocoa stroke-cream" strokeWidth="5" paintOrder="stroke">
            <text x={x + (room.width - fit.across) / 4} y={sideY} dy={fit.turned ? "1.1em" : "-.45em"} textAnchor="middle">{fit.side}</text>
            <text x={CX + 8} y={y + (room.length - fit.down) / 4} dy=".35em">{fit.end} cm</text>
          </g>
        </>
      )}
    </svg>
  );
}

/** "Will it fit your room?": the table's drawing plus a room check whose size goes into the WhatsApp message. */
export default function RoomFit({ size, room, onRoomChange, whatsAppLink }) {
  const current = room || DEFAULT_ROOM;
  const fit = roomFit(size, current);
  const [title, detail] = verdict(fit);

  return (
    <section id="room-fit" className="section-shell bg-linen" aria-labelledby="room-fit-heading">
      <div className="site-container">
        <h2 id="room-fit-heading" className="section-title">Will it fit your room?</h2>
        <p className="mt-4 max-w-2xl leading-7 text-umber">
          Here is the table at its real proportions. Set your room size below to see how much space is left around it.
        </p>
        <TableDimensions size={size} />

        <div className="mt-12 grid items-center gap-6 rounded-[1.25rem] bg-form-card px-5 py-7 sm:p-10 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-14">
          <div>
            <h3 className="font-display text-[1.65rem] font-medium leading-tight text-cocoa">Your dining area</h3>
            {[["width", "Width"], ["length", "Length"]].map(([key, label]) => (
              <div key={key} className="mt-6 font-normal text-cocoa">
                <div className="flex justify-between">
                  <label htmlFor={`room-${key}`}>{label}</label>
                  <span className="tabular-nums">{metres(current[key])}</span>
                </div>
                <input
                  id={`room-${key}`}
                  type="range"
                  min={LIMITS[key][0]}
                  max={LIMITS[key][1]}
                  step="10"
                  value={current[key]}
                  aria-valuetext={metres(current[key])}
                  onChange={(event) => onRoomChange({ ...current, [key]: Number(event.target.value) })}
                  className="mt-1 h-8 w-full cursor-pointer accent-cocoa"
                />
              </div>
            ))}
            <div className="mt-5 border-t border-oat pt-5 lg:min-h-[9.5rem]" aria-live="polite">
              <p className="font-display text-[1.65rem] font-medium leading-tight text-cocoa">{title}</p>
              <p className="mt-2 leading-7 text-umber">{detail}</p>
            </div>
            <a href={whatsAppLink} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5">
              {room ? "Send my room size" : "Ask on WhatsApp"}
            </a>
          </div>
          <Plan table={size} room={current} fit={fit} />
        </div>
      </div>
    </section>
  );
}
