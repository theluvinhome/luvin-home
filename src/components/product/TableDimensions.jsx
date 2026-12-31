import DimensionViews, { LEFT, TOP } from "./DimensionViews";

function TableSide({ span, height }) {
  const floor = TOP + height;
  const right = LEFT + span;
  const legTop = TOP + 5.8;
  return (
    <>
      <g className="fill-cocoa">
        <rect x={LEFT + 7} y={TOP + 2.4} width={Math.max(span - 14, 1)} height="3.4" />
        <path d={`M${LEFT + 9} ${legTop}h4.6L${LEFT + 7.6} ${floor}h-2.2z`} />
        <path d={`M${right - 9} ${legTop}h-4.6L${right - 7.6} ${floor}h2.2z`} />
      </g>
      <rect x={LEFT} y={TOP} width={span} height="2.4" rx=".8" className="fill-white stroke-cocoa" strokeWidth=".6" />
    </>
  );
}

/** Front and side view of a rectangular table at its real proportions. */
export default function TableDimensions({ size }) {
  const { height } = size;
  const long = Math.max(size.length, size.width);
  const short = Math.min(size.length, size.width);

  return (
    <DimensionViews
      height={height}
      textSize={Math.max(long * 0.057, 5)}
      front={{ span: long, label: `Front view: ${long} cm long, ${height} cm high`, drawing: <TableSide span={long} height={height} /> }}
      side={{ span: short, label: `Side view: ${short} cm wide`, drawing: <TableSide span={short} height={height} /> }}
    />
  );
}
