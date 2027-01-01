import { useMemo } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { HeartOff } from "lucide-react";
import Breadcrumb from "../components/Breadcrumb";
import ProductGrid from "../components/ProductGrid";
import { useSavedProducts } from "../context/SavedProductsContext";
import { productSlug } from "../lib/slug";

export default function WishlistPage() {
  const { products } = /** @type {any} */ (useOutletContext());
  const { wishlist } = useSavedProducts();

  const savedProducts = useMemo(() => products.filter((product) => wishlist.includes(productSlug(product))), [products, wishlist]);

  return (
    <section className="page-shell bg-cream">
      <div className="site-container">
        <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Wishlist" }]} />
        <div className="mt-6">
          <p className="section-kicker">Wishlist</p>
          <h1 className="mt-4 section-title">
            Saved Products
          </h1>
        </div>

        {savedProducts.length > 0 ? (
          <ProductGrid products={savedProducts} className="mt-12" />
        ) : (
          <div className="mt-16 flex flex-col items-center gap-4 text-center">
            <HeartOff size={40} className="text-cocoa/30" aria-hidden="true" />
            <p className="max-w-sm text-cocoa/70">
              No products saved yet. Browse the catalog and tap the heart icon to save your favorite
              pieces.
            </p>
            <Link
              to="/products"
              className="premium-button inline-flex items-center gap-2 bg-cocoa px-7 py-3.5 text-sm font-bold text-cream hover:bg-umber"
            >
              Browse Products
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
