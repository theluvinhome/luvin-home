import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductVisualPlaceholder from "../ProductVisualPlaceholder";
import { colourSwatch } from "../../data/colourSwatches";
import { cmsImageSrcSet, cmsImageUrl } from "../../lib/cmsImage";
import { availabilityNote, erpVariants } from "../../lib/erpVariants";
import { isLandscape, landscapeFromUrl } from "../../lib/homeProducts";
import { productSlug } from "../../lib/slug";

/** Landscape per photo url. Most file names carry the size; the others are measured once, from the smallest file. */
function useLandscape(products) {
  const [measured, setMeasured] = useState({});

  useEffect(() => {
    let active = true;
    products.forEach((product) => {
      const url = cmsImageUrl(product.mainImage, { width: 1 });
      if (!url || landscapeFromUrl(product.mainImage) !== null) return;
      const probe = new window.Image();
      probe.onload = () => active && setMeasured((current) => (url in current ? current : { ...current, [url]: isLandscape(probe.naturalWidth, probe.naturalHeight) }));
      probe.src = url;
    });
    return () => { active = false; };
  }, [products]);

  return (product) => landscapeFromUrl(product.mainImage) ?? measured[cmsImageUrl(product.mainImage, { width: 1 })] ?? false;
}

function Piece({ product, wide }) {
  const [failedUrl, setFailedUrl] = useState("");
  const name = product.name?.trim() || "Untitled product";
  const photo = product.mainImageUrl && product.mainImageUrl !== failedUrl ? product.mainImageUrl : "";
  const colours = erpVariants(product).filter((variant) => variant.colour?.trim());
  const note = availabilityNote(product);

  return (
    <li className={wide ? "col-span-2" : ""}>
      <Link to={`/products/${productSlug(product)}`} className="group block">
        <div className={`relative overflow-hidden rounded-[4px] bg-linen ${wide ? "aspect-[3/2]" : "aspect-[3/4]"}`}>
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
    </li>
  );
}

/** The products on the homepage: landscape photos first and wide, portrait photos after them, without prices. */
export default function HomeCollection({ products }) {
  const landscape = useLandscape(products);
  const pieces = products.map((product) => ({ product, wide: landscape(product) }));
  const ordered = [...pieces.filter((piece) => piece.wide), ...pieces.filter((piece) => !piece.wide)];

  return (
    <section id="collection" className="section-shell bg-form-card" aria-labelledby="collection-heading">
      <div className="site-container">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <h2 id="collection-heading" className="section-title max-w-[15em]">For sitting, sleeping, and long dinners</h2>
          <Link to="/products" className="link-gold">Open the full catalogue</Link>
        </div>
        <ul className="mt-9 grid grid-cols-2 gap-x-3.5 gap-y-9 lg:mt-12 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-[3.25rem]">
          {ordered.map(({ product, wide }, index) => <Piece key={product._id || `${productSlug(product)}-${index}`} product={product} wide={wide} />)}
        </ul>
      </div>
    </section>
  );
}
