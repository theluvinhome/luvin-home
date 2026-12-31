import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { cmsImageSrcSet } from "../../lib/cmsImage";
import { coverPhoto } from "../../lib/roomPhoto";

const BUILT_IN_PHOTO = "/hero-living-room.jpg";

/** The hero style "room": a wide photo of real pieces with the headline below it. */
export default function RoomHero({ homepage, hasCollection }) {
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
  // A narrow screen shows part of the photo. The saved place of the first product keeps that product in view.
  const focusX = (usesSaved && homepage.heroTags?.[0]?.x) || 50;
  const photo = frame && photoRatio ? coverPhoto(frame, photoRatio, focusX) : null;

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
