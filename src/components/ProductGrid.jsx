import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Heart, Scale } from "lucide-react";
import ProductVisualPlaceholder from "./ProductVisualPlaceholder";
import { SHOW_WISHLIST_COMPARE } from "../config/features";
import { useSavedProducts } from "../context/SavedProductsContext";
import { colourSwatch } from "../data/colourSwatches";
import { useLandscape } from "../hooks/useLandscape";
import { cmsImageSrcSet } from "../lib/cmsImage";
import { availabilityNote, erpVariants } from "../lib/erpVariants";
import { fillRow, landscapeFirst } from "../lib/homeProducts";
import { productSlug } from "../lib/slug";

/** Wishlist and Compare, hidden until SHOW_WISHLIST_COMPARE is on. */
function SaveButtons({ slug }) {
  const { isWishlisted, toggleWishlist, isCompared, toggleCompare, compareFull } = useSavedProducts();
  const wishlisted = isWishlisted(slug);
  const compared = isCompared(slug);
  const button = "inline-flex items-center gap-1.5 text-[0.95rem] text-umber hover:text-gold-deep disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
      <button type="button" onClick={() => toggleWishlist(slug)} aria-pressed={wishlisted} className={button}>
        <Heart size={15} fill={wishlisted ? "currentColor" : "none"} aria-hidden="true" /> {wishlisted ? "Saved" : "Save"}
      </button>
      <button type="button" onClick={() => toggleCompare(slug)} disabled={!compared && compareFull} aria-pressed={compared} className={button}>
        {compared ? <Check size={15} aria-hidden="true" /> : <Scale size={15} aria-hidden="true" />} {compared ? "Added to compare" : "Compare"}
      </button>
    </div>
  );
}

function ProductCard({ product, wide }) {
  const [failedUrl, setFailedUrl] = useState("");
  const name = product.name?.trim() || "Untitled product";
  const photo = product.mainImageUrl && product.mainImageUrl !== failedUrl ? product.mainImageUrl : "";
  const colours = erpVariants(product).filter((variant) => variant.colour?.trim());
  const note = availabilityNote(product);

  return (
    <li className={`min-w-0 ${wide ? "col-span-2" : ""}`}>
      <Link to={`/products/${productSlug(product)}`} className="group block">
        <div className="product-shot relative overflow-hidden rounded bg-linen">
          {photo ? (
            <img
              src={photo}
              srcSet={cmsImageSrcSet(product.mainImage, [450, 900, 1350])}
              sizes={wide ? "(min-width: 1024px) 590px, 95vw" : "(min-width: 1024px) 285px, 48vw"}
              alt={product.mainImage?.altText || name}
              loading="lazy"
              decoding="async"
              onError={() => setFailedUrl(photo)}
              className="h-full w-full object-cover"
            />
          ) : (
            <ProductVisualPlaceholder category={product.category} fill />
          )}
        </div>
        <h3 className="mt-3.5 font-display text-[1.4rem] font-medium leading-[1.12] text-cocoa transition-colors duration-200 [font-variant-numeric:lining-nums] [overflow-wrap:anywhere] group-hover:text-gold-deep lg:mt-4 lg:text-[1.6rem]">
          {name}
        </h3>
      </Link>
      {colours.length > 0 && (
        <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-[0.95rem] leading-relaxed text-umber" aria-label="Colours">
          {colours.map((variant) => {
            const swatch = colourSwatch(variant.colour);
            return (
              <li key={variant.sku} className="flex gap-2">
                {swatch && <span className="mt-[0.42em] h-[13px] w-[13px] shrink-0 rounded-full border border-cocoa/25" style={{ backgroundColor: swatch }} aria-hidden="true" />}
                <span>{variant.colour}{!note && !variant.available && " (out of stock)"}</span>
              </li>
            );
          })}
        </ul>
      )}
      {note && <p className="mt-1.5 text-[0.95rem] font-normal text-clay-strong">{note}</p>}
      {SHOW_WISHLIST_COMPARE && <SaveButtons slug={productSlug(product)} />}
    </li>
  );
}

/**
 * The one way products are listed: landscape photos first and two columns wide, portrait photos after them,
 * every photo in a row equally tall, without prices. `oneRow` shows only as many products as fill a desktop row.
 * @param {{products: any[], oneRow?: boolean, className?: string}} props
 */
export default function ProductGrid({ products, oneRow = false, className = "" }) {
  const landscape = useLandscape(products);
  const shown = oneRow ? fillRow(products, landscape) : products;

  return (
    <ul className={`product-grid ${className}`}>
      {landscapeFirst(shown, landscape).map((product, index) => (
        <ProductCard key={product._id || `${productSlug(product)}-${index}`} product={product} wide={landscape(product)} />
      ))}
    </ul>
  );
}
