import { DEFAULT_ROOM, metres, roomFit } from "../../lib/roomFit";
import RoomPlan from "./RoomPlan";
import TableDimensions from "./TableDimensions";

const LIMITS = { width: [180, 500], length: [180, 400] };

function verdict({ level, tightest }) {
  const space = `About ${tightest} cm on the tightest side.`;
  if (level === "none") return ["It will not fit", "The table is too large for this space. Ask us about other sizes."];
  if (level === "tight") return ["It will feel tight", `${space} Placing the table against a wall may work better. Ask us before you order.`];
  if (level === "fits") return ["It fits", `${space} That is enough to pull out a chair, with less room to walk behind it.`];
  return ["It fits comfortably", `${space} People can walk past while others are seated.`];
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
          <RoomPlan table={size} room={current} />
        </div>
      </div>
    </section>
  );
}
