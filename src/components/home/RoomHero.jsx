import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { cmsImageSrcSet } from "../../lib/cmsImage";
import { isListed } from "../../lib/homeProducts";
import { coverPhoto, placeTag } from "../../lib/roomPhoto";
import { productSlug } from "../../lib/slug";

const BUILT_IN_PHOTO = "/hero-living-room.jpg";

/** The hero style "room": a wide photo of real pieces, each named on the photo, with the headline below it. */
export default function RoomHero({ homepage, products, hasCollection }) {
  const frameRef = useRef(null);
  const [frame, setFrame] = useState(null);
  const [photoRatio, setPhotoRatio] = useState(0);
  const [failedUrl, setFailedUrl] = useState("");

  useEffect(() => {
    const measure = () => setFrame({ width: frameRef.current.clientWidth, height: frameRef.current.clientHeight });
    measure();
    const observer = new window.ResizeObserver(measure);
    observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  const saved = homepage.heroImage?.url;
  const usesSaved = Boolean(saved) && saved !== failedUrl;
  // The tags belong to the saved photo only, and only to products that are still in the catalogue.
  const tags = (usesSaved && Array.isArray(homepage.heroTags) ? homepage.heroTags : [])
    .map((tag) => ({ ...tag, product: products.find((product) => product._id === tag.productId && isListed(product)) }))
    .filter((tag) => tag.product);
  const photo = frame && photoRatio ? coverPhoto(frame, photoRatio, tags[0]?.x ?? 50) : null;

  return (
    <section id="home" className="bg-cream pt-[var(--header-h)]" aria-labelledby="home-heading">
      <div ref={frameRef} className="relative h-[350px] overflow-hidden bg-linen sm:h-[420px] lg:h-[clamp(360px,calc(100svh-290px),600px)]">
        <img
          src={usesSaved ? saved : BUILT_IN_PHOTO}
          srcSet={usesSaved ? cmsImageSrcSet(homepage.heroImage, [800, 1200, 1600, 1920]) : undefined}
          sizes="max(100vw, 900px)"
          alt={(usesSaved && homepage.heroImage.altText) || "Living room with Luvin Home furniture"}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover"
          style={photo ? { objectPosition: `${photo.left}px ${photo.top}px` } : undefined}
          onLoad={(event) => setPhotoRatio(event.currentTarget.naturalWidth / event.currentTarget.naturalHeight)}
          onError={() => setFailedUrl(saved || "")}
        />
        {photo && tags.map(({ productId, product, x, y }) => {
          const place = placeTag({ x, y }, photo, frame);
          if (!place) return null;
          return (
            <Link
              key={productId}
              to={`/products/${productSlug(product)}`}
              className={`group absolute flex min-h-11 -translate-y-1/2 items-center gap-3 ${place.labelSide === "left" ? "translate-x-[calc(-100%+13px)] flex-row-reverse" : "-translate-x-[13px]"}`}
              style={{ left: place.left, top: place.top }}
            >
              <span className="h-[26px] w-[26px] shrink-0 rounded-full border-[8px] border-cocoa bg-form-card ring-2 ring-form-card" aria-hidden="true" />
              <span
                className="w-max rounded-[1.3rem] bg-form-card px-4 py-2 text-[0.95rem] font-normal leading-tight text-cocoa transition-colors duration-200 group-hover:bg-cocoa group-hover:text-cream"
                style={{ maxWidth: place.labelWidth }}
              >
                {product.name}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="safe-x px-5 sm:px-8">
        <div className="site-container grid gap-5 pb-20 pt-8 md:grid-cols-[1.15fr_1fr] md:items-end md:gap-16 lg:pb-28 lg:pt-10">
          <h1 id="home-heading" className="text-balance font-display text-[clamp(2.7rem,5vw,4.4rem)] font-medium leading-none tracking-[-0.01em] text-cocoa">
            {homepage.heroTitle}
          </h1>
          <div>
            <p className="max-w-xl text-[1.05rem] leading-8 text-umber">{homepage.heroDescription}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-5">
              {hasCollection
                ? <a href="#collection" className="btn-primary">Explore the collection</a>
                : <Link to="/products" className="btn-primary">Explore the collection</Link>}
              <Link to="/contact" className="link-gold">Plan your space</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
