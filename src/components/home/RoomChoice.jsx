import { useState } from "react";
import { Link } from "react-router-dom";
import RoomPlan from "../product/RoomPlan";
import SofaPlan from "../product/SofaPlan";
import { DEFAULT_LIVING_ROOM, DEFAULT_ROOM, metres, roomFit, sofaFit, sofaVerdict, tableVerdict } from "../../lib/roomFit";
import { productSlug } from "../../lib/slug";

/** The drawing and the answer for one piece, in the room its own page starts with. */
function Result({ table, sofa }) {
  const [title, detail] = table ? tableVerdict(roomFit(table, DEFAULT_ROOM)) : sofaVerdict(sofa, sofaFit(sofa, DEFAULT_LIVING_ROOM));
  const room = table
    ? `${metres(DEFAULT_ROOM.width)} by ${metres(DEFAULT_ROOM.length)} dining area`
    : `${metres(DEFAULT_LIVING_ROOM.wall)} by ${metres(DEFAULT_LIVING_ROOM.depth)} living room`;
  return (
    <>
      {table ? <RoomPlan table={table} room={DEFAULT_ROOM} closeUp /> : <SofaPlan sofa={sofa} room={DEFAULT_LIVING_ROOM} closeUp />}
      {/* The height is kept, so nothing below moves when another piece is chosen. */}
      <div className="mt-4 min-h-[10.5rem] sm:min-h-[7.5rem]" aria-live="polite">
        <p className="font-display text-[1.6rem] font-medium leading-tight text-cocoa">{title}</p>
        <p className="mt-1.5 leading-7 text-umber">Shown in a {room}. {detail}</p>
      </div>
    </>
  );
}

/** "Will it fit your room?" on the homepage: choose a piece, see it to scale, then set the real room size on its own page. */
export default function RoomChoice({ pieces }) {
  const [chosen, setChosen] = useState("");
  const current = pieces.find(({ product }) => productSlug(product) === chosen) || pieces[0];

  return (
    <section id="room-check" className="section-shell bg-linen" aria-labelledby="room-check-heading">
      {/* On phones the choices sit right above the drawing, so a tap and its result are on one screen. */}
      <div className="site-container grid items-start lg:grid-cols-[1fr_1.1fr] lg:grid-rows-[auto_1fr] lg:gap-x-[4.5rem]">
        <div className="min-w-0">
          <h2 id="room-check-heading" className="section-title">Will it fit your room?</h2>
          <p className="mt-3.5 text-umber">Choose a piece to see it to scale from above.</p>
          <ul className="mb-6 mt-5 border-t border-oat lg:mb-8 lg:mt-7">
            {pieces.map(({ product, table, sofa }) => {
              const active = product === current.product;
              return (
                <li key={productSlug(product)} className="border-b border-oat">
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setChosen(productSlug(product))}
                    className={`group flex min-h-[3.1rem] w-full items-baseline justify-between gap-3 py-2.5 text-left lg:min-h-[3.6rem] lg:py-3.5 ${active ? "text-cocoa" : "text-umber"}`}
                  >
                    <span className={`relative font-display text-[1.25rem] font-medium leading-tight transition-[padding] duration-200 [font-variant-numeric:lining-nums] group-hover:text-cocoa lg:text-[1.45rem] ${active ? "pl-6" : ""}`}>
                      {active && <span className="absolute left-0 top-[0.38em] h-[11px] w-[11px] rounded-full bg-clay" aria-hidden="true" />}
                      {product.name}
                    </span>
                    <span className={`shrink-0 text-[0.95rem] ${active ? "font-normal" : ""}`}>
                      {table ? `${table.length} × ${table.width}` : `${sofa.width} × ${sofa.depth}`} cm
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Result table={current.table} sofa={current.sofa} />
        </div>
        <div>
          <Link to={`/products/${productSlug(current.product)}#room-fit`} className="btn-primary">Check my room size</Link>
        </div>
      </div>
    </section>
  );
}
