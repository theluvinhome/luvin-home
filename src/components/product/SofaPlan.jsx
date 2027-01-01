import { metres, sofaFit } from "../../lib/roomFit";
import { CLOSE_UP_VIEW, SOFA_FILL, sofaShape } from "../../lib/sofaShape";

const CX = 270;
const CY = 220;

/** The living room from above, to scale: the sofa in the middle of the thick wall. Text is larger on phones.
    `closeUp` is the homepage's frame, the same one as in RoomPlan. */
export default function SofaPlan({ sofa, room, closeUp = false }) {
  const { side, front, level } = sofaFit(sofa, room);
  const { arm, inner, cushions, cushionWidth } = sofaShape(sofa);
  const x = CX - room.wall / 2;
  const y = CY - room.depth / 2;
  const left = CX - sofa.width / 2;
  const middle = y + sofa.depth / 2;
  const back = sofa.depth * 0.26;
  const fits = level !== "wide" && level !== "none";

  return (
    <svg
      viewBox={closeUp ? CLOSE_UP_VIEW : "0 0 540 440"}
      role="img"
      aria-label={`Top view, to scale: ${metres(room.wall)} wall and ${metres(room.depth)} depth with the ${sofa.kind} against the wall`}
      className={`block h-auto w-full font-sans ${closeUp ? "text-[16px] lg:text-[12px]" : "order-first text-[25px] lg:order-none lg:text-[17px]"}`}
    >
      <rect x={x} y={y} width={room.wall} height={room.depth} className={`${closeUp ? "fill-form-card" : "fill-cream"} stroke-cocoa`} strokeWidth="2" />
      <path d={`M${x - 4} ${y - 4}H${x + room.wall + 4}`} className="stroke-cocoa" strokeWidth="9" />
      <g className={SOFA_FILL} strokeWidth="1.5" opacity={fits ? 1 : 0.55} strokeDasharray={fits ? undefined : "6 4"}>
        <rect x={left} y={y + 1} width={sofa.width} height={sofa.depth} rx="7" />
        <rect x={left + arm} y={y + 1} width={inner} height={back} rx="4" />
        {Array.from({ length: cushions }, (_, index) => (
          <rect key={index} x={left + arm + index * cushionWidth} y={y + 1 + back} width={cushionWidth} height={sofa.depth - back - 1} rx="5" />
        ))}
      </g>
      {fits && (
        <>
          <path
            d={`M${CX} ${y + sofa.depth + 3}V${y + room.depth - 3}${side > 8 ? `M${x + 3} ${middle}H${left - 3}` : ""}`}
            className="fill-none stroke-clay-strong" strokeWidth="1.5" strokeDasharray="4 4"
          />
          <g className={`fill-cocoa ${closeUp ? "stroke-form-card" : "stroke-cream"}`} strokeWidth={closeUp ? 3 : 5} paintOrder="stroke">
            {side >= 45 && <text x={(x + left) / 2} y={middle} dy="-.45em" textAnchor="middle">{side}{closeUp && " cm"}</text>}
            <text x={CX + 9} y={y + sofa.depth + front / 2} dy=".35em">{front} cm</text>
          </g>
        </>
      )}
    </svg>
  );
}
