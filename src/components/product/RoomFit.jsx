import { DEFAULT_ROOM, roomFit } from "../../lib/roomFit";
import RoomCheck from "./RoomCheck";
import RoomPlan from "./RoomPlan";
import TableDimensions from "./TableDimensions";

const SLIDERS = [
  { key: "width", label: "Width", min: 180, max: 500 },
  { key: "length", label: "Length", min: 180, max: 400 },
];

function verdict({ level, tightest }) {
  const space = `About ${tightest} cm on the tightest side.`;
  if (level === "none") return ["It will not fit", "The table is too large for this space. Ask us about other sizes."];
  if (level === "tight") return ["It will feel tight", `${space} Placing the table against a wall may work better. Ask us before you order.`];
  if (level === "fits") return ["It fits", `${space} That is enough to pull out a chair, with less room to walk behind it.`];
  return ["It fits comfortably", `${space} People can walk past while others are seated.`];
}

/** The room check for a rectangular table. */
export default function RoomFit({ size, room, onRoomChange, whatsAppLink }) {
  const current = room || DEFAULT_ROOM;
  const [title, detail] = verdict(roomFit(size, current));

  return (
    <RoomCheck
      intro="Here is the table at its real proportions. Set your room size below to see how much space is left around it."
      drawing={<TableDimensions size={size} />}
      plan={<RoomPlan table={size} room={current} />}
      heading="Your dining area"
      sliders={SLIDERS}
      current={current}
      touched={Boolean(room)}
      onRoomChange={onRoomChange}
      title={title}
      detail={detail}
      whatsAppLink={whatsAppLink}
    />
  );
}
