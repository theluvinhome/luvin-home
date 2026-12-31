import { SOFA_FILL, sofaShape } from "../../lib/sofaShape";
import DimensionViews, { LEFT, TOP } from "./DimensionViews";

const FLOOR_GAP = 0.17; // legs, as part of the height
const ARM_TOP = 0.21;

function SofaFront({ size }) {
  const { width, height } = size;
  const { arm, inner, cushions, cushionWidth } = sofaShape(size);
  const at = (part) => TOP + height * part;
  const base = at(1 - FLOOR_GAP);
  return (
    <>
      <path d={`M${LEFT + arm * 0.4} ${base}V${TOP + height}M${LEFT + width - arm * 0.4} ${base}V${TOP + height}`} className="stroke-cocoa" strokeWidth="4" />
      <g className={SOFA_FILL} strokeWidth="1.5">
        <rect x={LEFT + arm * 0.75} y={TOP} width={inner + arm * 0.5} height={height * 0.5} rx="5" />
        {Array.from({ length: cushions }, (_, index) => (
          <rect key={index} x={LEFT + arm + index * cushionWidth + cushionWidth * 0.08} y={at(0.19)} width={cushionWidth * 0.84} height={height * 0.36} rx="6" />
        ))}
        <rect x={LEFT + arm} y={at(0.52)} width={inner} height={base - at(0.52)} rx="3" />
        {[LEFT, LEFT + width - arm].map((x) => <rect key={x} x={x} y={at(ARM_TOP)} width={arm} height={base - at(ARM_TOP)} rx="4" />)}
      </g>
    </>
  );
}

function SofaSide({ size: { depth, height } }) {
  const right = LEFT + depth;
  const floor = TOP + height;
  const base = floor - height * FLOOR_GAP;
  const armTop = TOP + height * ARM_TOP;
  return (
    <>
      <path d={`M${LEFT + depth * 0.1} ${floor - 1.5}H${right - depth * 0.1}M${LEFT + depth * 0.19} ${base}L${LEFT + depth * 0.13} ${floor - 1.5}M${right - depth * 0.19} ${base}L${right - depth * 0.13} ${floor - 1.5}`} className="fill-none stroke-cocoa" strokeWidth="3" />
      <g className={SOFA_FILL} strokeWidth="1.5">
        <rect x={right - depth * 0.24} y={TOP} width={depth * 0.2} height={height * 0.5} rx="5" />
        <rect x={LEFT} y={armTop} width={depth} height={base - armTop} rx="4" />
      </g>
    </>
  );
}

/** Front and side view of a straight sofa or armchair. The outer sizes are to scale, the shape is simplified. */
export default function SofaDimensions({ size }) {
  const { width, depth, height } = size;
  return (
    <DimensionViews
      height={height}
      textSize={Math.max(width * 0.057, 12)}
      maxWidth={Math.min(880, (width + depth) * 2 + 140)}
      front={{ span: width, label: `Front view: ${width} cm wide, ${height} cm high`, drawing: <SofaFront size={size} /> }}
      side={{ span: depth, label: `Side view: ${depth} cm deep`, drawing: <SofaSide size={size} /> }}
    />
  );
}
