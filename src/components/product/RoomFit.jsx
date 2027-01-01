import { DEFAULT_ROOM, roomFit, tableVerdict } from "../../lib/roomFit";
import RoomCheck from "./RoomCheck";
import RoomPlan from "./RoomPlan";
import TableDimensions from "./TableDimensions";

const SLIDERS = [
  { key: "width", label: "Width", min: 180, max: 500 },
  { key: "length", label: "Length", min: 180, max: 400 },
];

/** The room check for a rectangular table. */
export default function RoomFit({ size, room, onRoomChange, whatsAppLink }) {
  const current = room || DEFAULT_ROOM;
  const [title, detail] = tableVerdict(roomFit(size, current));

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
