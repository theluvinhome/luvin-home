export const TOP = 20;
export const LEFT = 12;

/** One side of a piece, drawn in centimetres so both views share the same scale. */
function View({ span, height, showHeight, textSize, label, caption, children }) {
  const floor = TOP + height;
  const right = LEFT + span;
  const viewWidth = right + (showHeight ? 18 + textSize : LEFT);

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
        {children}
      </svg>
      <figcaption className="mt-3 text-center text-[0.95rem] text-umber">{caption}</figcaption>
    </figure>
  );
}

/** Front and side view of a piece at its real proportions. Each view: its width in cm, its spoken label and the drawing inside it. */
export default function DimensionViews({ front, side, height, textSize, maxWidth = 880 }) {
  const frontWidth = front.span + LEFT + 18 + textSize;
  const sideWidth = side.span + 2 * LEFT;
  const style = /** @type {import("react").CSSProperties} */ ({ "--views": `${frontWidth}fr ${sideWidth}fr`, "--side": `${(sideWidth / frontWidth) * 100}%`, maxWidth });

  return (
    <div className="mt-10 grid gap-9 sm:items-end sm:gap-8 sm:[grid-template-columns:var(--views)]" style={style}>
      <View span={front.span} height={height} showHeight textSize={textSize} label={front.label} caption="From the front">{front.drawing}</View>
      <div className="mx-auto w-[var(--side)] sm:w-full">
        <View span={side.span} height={height} showHeight={false} textSize={textSize} label={side.label} caption="From the side">{side.drawing}</View>
      </div>
    </div>
  );
}
