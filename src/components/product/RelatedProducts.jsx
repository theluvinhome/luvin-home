import { useMemo } from "react";
import ProductGrid from "../ProductGrid";
import { isListed } from "../../lib/homeProducts";
import { productSlug } from "../../lib/slug";

/** One row of other products, the same category first. */
export default function RelatedProducts({ product, products }) {
  const related = useMemo(() => {
    const same = (item) => Number(item.collection?.slug === product.collection?.slug);
    return products
      .filter((item) => item !== product && productSlug(item) !== productSlug(product) && isListed(item))
      .sort((a, b) => same(b) - same(a))
      .slice(0, 4);
  }, [product, products]);

  if (!related.length) return null;
  return (
    <section className="section-shell bg-linen" aria-labelledby="related-heading">
      <div className="site-container">
        <h2 id="related-heading" className="section-title">You may also like</h2>
        <ProductGrid products={related} oneRow className="mt-9 lg:mt-12" />
      </div>
    </section>
  );
}
