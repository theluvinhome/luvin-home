import { Link } from "react-router-dom";
import RoomPlan from "../product/RoomPlan";
import { DEFAULT_ROOM } from "../../lib/roomFit";
import { productSlug } from "../../lib/slug";

/** Leads to the room check on the Elora Dining Table's page, with the same drawing at the check's starting size. */
export default function TableFit({ product, size }) {
  const seats = product.seats?.trim();
  return (
    <section id="table-fit" className="section-shell bg-linen" aria-labelledby="table-fit-heading">
      <div className="site-container grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <h2 id="table-fit-heading" className="section-title">Will the Elora table fit your dining area?</h2>
          <p className="mb-7 mt-5 max-w-md text-[1.05rem] leading-8 text-umber">
            It {seats && `seats ${seats.charAt(0).toLowerCase()}${seats.slice(1)} and `}measures {size.length} × {size.width} cm. Set your room size and see how much space is left to pull out a chair.
          </p>
          <Link to={`/products/${productSlug(product)}#room-fit`} className="btn-primary">Check my room size</Link>
        </div>
        <RoomPlan table={size} room={DEFAULT_ROOM} closeUp />
      </div>
    </section>
  );
}
