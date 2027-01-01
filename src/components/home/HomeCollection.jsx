import { Link } from "react-router-dom";
import ProductGrid from "../ProductGrid";

/** The products on the homepage. */
export default function HomeCollection({ products }) {
  return (
    <section id="collection" className="section-shell bg-form-card" aria-labelledby="collection-heading">
      <div className="site-container">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <h2 id="collection-heading" className="section-title max-w-[15em]">For sitting, sleeping, and long dinners</h2>
          <Link to="/products" className="link-gold">Open the full catalogue</Link>
        </div>
        <ProductGrid products={products} className="mt-9 lg:mt-12" />
      </div>
    </section>
  );
}
