import { Link } from "react-router-dom";
import { DEFAULT_LIVING_ROOM, sofaFit, sofaForWall } from "../../lib/roomFit";
import { productSlug } from "../../lib/slug";
import RoomCheck from "./RoomCheck";
import SofaDimensions from "./SofaDimensions";
import SofaPlan from "./SofaPlan";

function verdict({ kind, width, depth }, { level, side, front, over }) {
  if (level === "wide") return ["It is too wide for this wall", `The ${kind} is ${width} cm wide, ${over} cm more than your wall.`];
  if (level === "none") return ["It is too deep for this room", `The ${kind} is ${depth} cm deep, which leaves no space in front.`];
  const space = side > 0 ? `About ${side} cm is left on each side and ${front} cm in front.` : `It fills the whole wall, with ${front} cm in front.`;
  if (level === "tight") return ["It will feel tight", `${space} That is little room to walk past. Ask us before you order.`];
  if (level === "fits") return ["It fits", `${space} One person can walk past, with little room for a coffee table.`];
  return ["It fits comfortably", `${space} People can walk past while others are seated.`];
}

/** The room check for a sofa or armchair standing against a wall. */
export default function SofaRoomFit({ size, product, products, room, onRoomChange, whatsAppLink }) {
  const current = room || DEFAULT_LIVING_ROOM;
  const fit = sofaFit(size, current);
  const [title, detail] = verdict(size, fit);
  const other = fit.level === "wide" ? sofaForWall(products, product, current.wall) : null;

  return (
    <RoomCheck
      intro={`Here is the ${size.kind} at its real proportions. Set your wall and room size below to see how much space is left.`}
      drawing={<SofaDimensions size={size} />}
      plan={<SofaPlan sofa={size} room={current} />}
      heading="Your living room"
      sliders={[
        { key: "wall", label: `Wall behind the ${size.kind}`, min: 160, max: 500 },
        { key: "depth", label: "From that wall to the opposite side", min: 150, max: 400 },
      ]}
      current={current}
      touched={Boolean(room)}
      onRoomChange={onRoomChange}
      title={title}
      detail={
        <>
          {detail}
          {other && <> The <Link to={`/products/${productSlug(other.product)}#room-fit`} className="text-cocoa underline decoration-clay underline-offset-4">{other.product.name}</Link> is {other.size.width} cm wide.</>}
        </>
      }
      whatsAppLink={whatsAppLink}
    />
  );
}
