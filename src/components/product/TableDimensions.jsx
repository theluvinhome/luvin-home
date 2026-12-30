const TOP = 20;
const LEFT = 12;

/** One side of a rectangular table, drawn in centimetres so both views share the same scale. */
function View({ span, height, showHeight, textSize, label, caption }) {
  const floor = TOP + height;
  const right = LEFT + span;
  const viewWidth = right + (showHeight ? 18 + textSize : LEFT);
  const legTop = TOP + 5.8;

  return (
    <figure>
      <svg viewBox={`0 0 ${viewWidth} ${floor + 6}`} role="img" aria-label={label} className="block h-auto w-full overflow-visible font-sans">
        <g className="fill-none stroke-clay-strong" strokeWidth=".6">
          <path d={`M${LEFT} 8v8M${right} 8v8M${LEFT} 12H${right}`} />
          {showHeight && <path d={`M${right + 7} ${TOP}h8M${right + 7} ${floor}h8M${right + 11} ${TOP}V${floor}`} />}
        </g>
        <g className="fill-cocoa" fontSize={textSize} textAnchor="middle">
          <text x={LEFT + span / 2} y="7">{span} cm</text>
          {showHeight && (
            <text transform={`translate(${right + 13 + textSize * 0.8} ${TOP + height / 2}) rotate(-90)`}>{height} cm</text>
          )}
        </g>
        <path d={`M${LEFT - 6} ${floor}H${right + 6}`} className="stroke-oat" strokeWidth=".8" />
        <g className="fill-cocoa">
          <rect x={LEFT + 7} y={TOP + 2.4} width={Math.max(span - 14, 1)} height="3.4" />
          <path d={`M${LEFT + 9} ${legTop}h4.6L${LEFT + 7.6} ${floor}h-2.2z`} />
          <path d={`M${right - 9} ${legTop}h-4.6L${right - 7.6} ${floor}h2.2z`} />
        </g>
        <rect x={LEFT} y={TOP} width={span} height="2.4" rx=".8" className="fill-white stroke-cocoa" strokeWidth=".6" />
      </svg>
      <figcaption className="mt-3 text-center text-[0.95rem] text-umber">{caption}</figcaption>
    </figure>
  );
}

/** Front and side view of a rectangular table at its real proportions. */
export default function TableDimensions({ size }) {
  const long = Math.max(size.length, size.width);
  const short = Math.min(size.length, size.width);
  const textSize = Math.max(long * 0.057, 5);
  const front = long + LEFT + 18 + textSize;
  const side = short + 2 * LEFT;
  const style = /** @type {import("react").CSSProperties} */ ({ "--views": `${front}fr ${side}fr`, "--side": `${(side / front) * 100}%` });

  return (
    <div className="mt-10 grid max-w-[880px] gap-9 sm:items-end sm:gap-8 sm:[grid-template-columns:var(--views)]" style={style}>
      <View span={long} height={size.height} showHeight textSize={textSize} label={`Front view: ${long} cm long, ${size.height} cm high`} caption="From the front" />
      <div className="mx-auto w-[var(--side)] sm:w-full">
        <View span={short} height={size.height} showHeight={false} textSize={textSize} label={`Side view: ${short} cm wide`} caption="From the side" />
      </div>
    </div>
  );
}
