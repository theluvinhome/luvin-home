import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Check, Heart, Scale } from "lucide-react";
import ProductVisualPlaceholder from "./ProductVisualPlaceholder";
import { createWhatsAppLink } from "../config/contact";
import { SHOW_WISHLIST_COMPARE } from "../config/features";
import { useSavedProducts } from "../context/SavedProductsContext";
import { colourSwatch } from "../data/colourSwatches";
import { askMessage } from "../lib/ask";
import { cmsImageSrcSet } from "../lib/cmsImage";
import { availabilityNote, erpVariants } from "../lib/erpVariants";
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

function ProductCard({ product, className = "" }) {
  const { siteSettings } = /** @type {any} */ (useOutletContext());
  const [failedUrl, setFailedUrl] = useState("");
  const name = product.name?.trim() || "Untitled product";
  const photo = product.mainImageUrl && product.mainImageUrl !== failedUrl ? product.mainImageUrl : "";
  const colours = erpVariants(product).filter((variant) => variant.colour?.trim());
  const note = availabilityNote(product);

  return (
    <li className={`flex min-w-0 flex-col ${className}`}>
      <Link to={`/products/${productSlug(product)}`} className="group block">
        <div className="product-shot relative overflow-hidden bg-linen">
          {photo ? (
            <img
              src={photo}
              srcSet={cmsImageSrcSet(product.mainImage, [450, 900, 1350])}
              /* A landscape photo is scaled to the frame's height, so it needs about a third more than the frame's width. */
              sizes="(min-width: 1024px) 510px, (min-width: 768px) 44vw, 64vw"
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
        {product.category && <p className="mt-3 text-[0.88rem] leading-normal text-umber lg:mt-[1.125rem] lg:text-[0.95rem]">{product.category}</p>}
        <h3 className="mt-0.5 font-display text-[1.4rem] font-medium leading-[1.12] text-cocoa transition-colors duration-200 [font-variant-numeric:lining-nums] [overflow-wrap:anywhere] group-hover:text-gold-deep lg:text-[1.6rem]">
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
      <a
        href={createWhatsAppLink(askMessage(product), siteSettings?.whatsAppNumber)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Ask on WhatsApp about ${name}`}
        className="mt-auto inline-flex min-h-[44px] items-center self-start pt-1.5 text-[0.7rem] font-medium uppercase tracking-[0.08em] text-cocoa transition-colors duration-200 hover:text-gold-deep lg:text-[0.75rem] lg:tracking-[0.14em]"
      >
        <span className="border-b border-clay">Ask on WhatsApp</span>
      </a>
      {SHOW_WISHLIST_COMPARE && <SaveButtons slug={productSlug(product)} />}
    </li>
  );
}

/**
 * The one way products are listed: equal arched photos in the given order, without prices.
 * `oneRow` shows one full row: three products, or two rows of two on a phone.
 * @param {{products: any[], oneRow?: boolean, className?: string}} props
 */
export default function ProductGrid({ products, oneRow = false, className = "" }) {
  return (
    <ul className={`product-grid ${className}`}>
      {(oneRow ? products.slice(0, 4) : products).map((product, index) => (
        <ProductCard key={product._id || `${productSlug(product)}-${index}`} product={product} className={oneRow && index === 3 ? "md:hidden" : ""} />
      ))}
    </ul>
  );
}
