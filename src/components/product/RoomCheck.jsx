import { metres } from "../../lib/roomFit";

/**
 * "Will it fit your room?": the drawing plus a room check whose size goes into the WhatsApp message.
 * Shared by tables (RoomFit) and sofas (SofaRoomFit).
 * `sliders` lists what the visitor can set, `current` holds the size shown now (in cm, by slider key),
 * and `touched` says whether the visitor set it.
 */
export default function RoomCheck({ intro, drawing, plan, heading, sliders, current, touched, onRoomChange, title, detail, whatsAppLink }) {
  return (
    <section id="room-fit" className="section-shell bg-linen" aria-labelledby="room-fit-heading">
      <div className="site-container">
        <h2 id="room-fit-heading" className="section-title">Will it fit your room?</h2>
        <p className="mt-4 max-w-2xl leading-7 text-umber">{intro}</p>
        {drawing}

        <div className="mt-12 grid items-center gap-6 rounded-[1.25rem] bg-form-card px-5 py-7 sm:p-10 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-14">
          <div>
            <h3 className="font-display text-[1.65rem] font-medium leading-tight text-cocoa">{heading}</h3>
            {sliders.map(({ key, label, min, max }) => (
              <div key={key} className="mt-6 font-normal text-cocoa">
                <div className="flex justify-between">
                  <label htmlFor={`room-${key}`}>{label}</label>
                  <span className="tabular-nums">{metres(current[key])}</span>
                </div>
                <input
                  id={`room-${key}`}
                  type="range"
                  min={min}
                  max={max}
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
              {touched ? "Send my room size" : "Ask on WhatsApp"}
            </a>
          </div>
          {plan}
        </div>
      </div>
    </section>
  );
}
