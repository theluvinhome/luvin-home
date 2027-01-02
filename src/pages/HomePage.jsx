import { useMemo } from "react";
import { Link, useOutletContext } from "react-router-dom";
import HomeCollection from "../components/home/HomeCollection";
import RoomChoice from "../components/home/RoomChoice";
import RoomHero from "../components/home/RoomHero";
import Steps from "../components/Steps";
import { heroOverlayValue, vision as defaultVision, mission as defaultMission, segments as defaultSegments, orderSteps, splitEmphasis, splitMissionLine } from "../data/homeCopy";
import { cmsImageSrcSet } from "../lib/cmsImage";
import { homeProducts } from "../lib/homeProducts";
import { fitPieces } from "../lib/roomFit";

/** Internal targets use the router (no full reload); anything else is a plain link. */
function SmartLink({ to, className, children }) {
  return to.startsWith("/") ? (
    <Link to={to} className={className}>
      {children}
    </Link>
  ) : (
    <a href={to} className={className}>
      {children}
    </a>
  );
}

/**
 * One full screen: the section is at least 100svh tall, starts below the fixed header and centres its
 * content in what is left. The styles "arch" (text + an arch photo frame) and "fullbleed" (a large photo
 * behind the text) are here; the third one chosen in /admin/content, "room", is RoomHero.
 */
function Hero({ homepage }) {
  const { before, emphasis, after } = splitEmphasis(homepage.heroTitle, "Every Space.");
  const fullBleed = homepage.heroStyle === "fullbleed";
  const heroImage = homepage.heroImage?.url || "/hero-living-room.jpg";
  const heroSrcSet = cmsImageSrcSet(homepage.heroImage, [800, 1200, 1600, 1920])
    || "/hero/hero-800.jpg 800w, /hero/hero-1200.jpg 1200w, /hero-living-room.jpg 1694w";
  const heroAlt = homepage.heroImage?.altText || "Warm modern living room with Luvin Home furniture";

  const text = (
    <div className={fullBleed ? "max-w-2xl" : ""}>
      {fullBleed && (
        <p className="eyebrow mb-6 flex items-center gap-4 !text-gold-soft">
          <span className="h-px w-10 bg-gold-soft" aria-hidden="true" />
          <span>✦ {homepage.heroEyebrow}</span>
        </p>
      )}
      <h1
        className={`font-display text-[clamp(2.7rem,5.2vw,4.6rem)] font-medium leading-[1.02] tracking-[-0.01em] ${fullBleed ? "max-w-[16ch] text-dark-text" : "text-balance text-cocoa"}`}
      >
        {before}
        {emphasis && <em className={`font-medium italic ${fullBleed ? "text-gold-soft" : "text-clay-strong"}`}>{emphasis}</em>}
        {after}
      </h1>
      <p className={`mt-7 max-w-xl text-[1.05rem] leading-8 sm:text-lg ${fullBleed ? "text-dark-text/90" : "text-umber"}`}>
        {homepage.heroDescription}
      </p>
      <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
        <SmartLink
          to={homepage.heroPrimaryCtaTarget || "/products"}
          className={fullBleed ? "btn-primary !bg-cream !text-cocoa hover:!bg-linen" : "btn-primary"}
        >
          {homepage.heroPrimaryCtaLabel || "Explore the collection"}
        </SmartLink>
        <Link to="/contact" className={fullBleed ? "link-gold !border-gold-soft !text-dark-text hover:!text-gold-soft" : "link-gold"}>
          Plan your space
        </Link>
      </div>
    </div>
  );

  if (fullBleed) {
    return (
      <section id="home" className="relative isolate overflow-hidden bg-cocoa text-dark-text">
        <img
          src={heroImage}
          srcSet={heroSrcSet}
          sizes="100vw"
          alt={heroAlt}
          width="1694"
          height="928"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="hero-media absolute inset-0 -z-10 h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
        {/* A flat veil keeps the text readable on any photo. */}
        <div
          className="absolute inset-0 -z-10"
          style={{ backgroundColor: `rgba(43, 31, 24, ${heroOverlayValue(homepage.heroOverlay) / 100})` }}
          aria-hidden="true"
        />
        <div className="safe-x px-5 pt-[var(--header-h)] sm:px-8">
          <div className="site-container flex min-h-[calc(100svh-var(--header-h))] items-center py-14 lg:py-20">{text}</div>
        </div>
      </section>
    );
  }

  return (
    <section id="home" className="safe-x bg-cream px-5 pt-[var(--header-h)] sm:px-8">
      <div className="site-container grid items-center gap-10 pb-[4.75rem] pt-8 lg:min-h-[min(42.5rem,calc(100svh-var(--header-h)))] lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pb-16 lg:pt-12">
        {text}

        {/* The padding keeps the gold arch, which sits to the right, inside the page. */}
        <div className="mx-auto w-full max-w-[27.25rem] pr-4 sm:pr-5">
          <div className="relative">
            {/* A thin gold arch, offset behind the photo. */}
            <div className="arch absolute inset-0 translate-x-3.5 translate-y-3.5 border border-clay sm:translate-x-5 sm:translate-y-5" aria-hidden="true" />
            <div className="arch relative h-[26rem] overflow-hidden bg-linen sm:h-[33rem]">
              <img
                src={heroImage}
                srcSet={heroSrcSet}
                sizes="(min-width: 1024px) 860px, 170vw"
                alt={heroAlt}
                width="1694"
                height="928"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-[58%_center]"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The kinds of home and work space, each leading to the contact form with that space already chosen. */
function SpacesSection({ segments }) {
  return (
    <section id="spaces" className="section-shell bg-cream" aria-labelledby="spaces-heading">
      <div className="site-container grid gap-7 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <h2 id="spaces-heading" className="section-title">Made for the way you live.</h2>
        <ul className="divide-y divide-oat border-y border-oat">
          {segments.map((segment) => (
            <li key={segment.key}>
              <Link to={`/contact?segment=${encodeURIComponent(segment.key)}`} className="group grid gap-x-6 gap-y-1 py-5 sm:grid-cols-[9.5rem_1fr] sm:items-baseline">
                <h3 className="font-display text-[1.9rem] font-medium leading-[1.1] text-cocoa transition-colors duration-200 group-hover:text-gold-deep">{segment.title}</h3>
                <p className="leading-7 text-umber">{segment.tagline}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function OrderSection() {
  return (
    <section id="how-to-order" className="section-shell bg-cream !pt-0" aria-labelledby="order-heading">
      <div className="site-container">
        <h2 id="order-heading" className="section-title">How to order</h2>
        <Steps items={orderSteps} className="mt-9 lg:mt-12" />
      </div>
    </section>
  );
}

function VisionSection({ vision }) {
  return (
    <section id="vision" className="section-shell bg-form-card text-center" aria-labelledby="vision-heading">
      <div className="site-container">
        <h2 id="vision-heading" className="text-umber">Our vision</h2>
        <p className="mx-auto mt-[1.125rem] max-w-[17em] text-balance font-display text-[clamp(2.1rem,4.4vw,3.75rem)] font-medium italic leading-[1.2] text-cocoa">{vision}</p>
      </div>
    </section>
  );
}

/** One column per mission line; the first letters spell LUVIN. */
function MissionSection({ mission }) {
  const lines = mission.map(splitMissionLine);
  return (
    <section id="mission" className="section-shell bg-cocoa text-dark-text" aria-labelledby="mission-heading">
      <div className="site-container">
        <h2 id="mission-heading" className="text-center text-dark-muted">Our mission</h2>
        <p className="mt-3 pl-[0.5em] text-center font-display text-[clamp(2.1rem,3.6vw,3.125rem)] font-medium leading-[1.1] tracking-[0.5em] text-gold-soft" aria-hidden="true">
          {lines.map(({ letter }) => letter).join("")}
        </p>
        <ol className="mt-9 grid lg:mt-14 lg:grid-cols-5">
          {lines.map(({ letter, lead, description }, index) => (
            <li key={`${index}-${lead}`} className="grid grid-cols-[4.5rem_1fr] border-t border-gold-soft/30 py-[1.375rem] lg:block lg:border-l lg:border-t-0 lg:px-6 lg:py-2 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0">
              <span className="row-span-2 font-display text-[3.6rem] font-medium leading-none text-gold-soft lg:text-[clamp(4rem,6vw,5.25rem)]" aria-hidden="true">{letter}</span>
              <h3 className="mt-1 font-display text-2xl font-medium leading-tight text-dark-text lg:mt-4">{lead}</h3>
              {description && <p className="mt-1 leading-7 text-dark-muted lg:mt-2.5">{description}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { homepage, products } = /** @type {any} */ (useOutletContext());

  const vision = homepage.vision || defaultVision;
  const mission = Array.isArray(homepage.mission) && homepage.mission.length ? homepage.mission : defaultMission;
  const segments = Array.isArray(homepage.segments) && homepage.segments.length ? homepage.segments : defaultSegments;
  const pieces = useMemo(() => homeProducts(products), [products]);
  const sizedPieces = useMemo(() => fitPieces(products), [products]);

  return (
    <>
      {homepage.heroStyle === "room"
        ? <RoomHero homepage={homepage} hasCollection={pieces.length > 0} />
        : <Hero homepage={homepage} />}
      {pieces.length > 0 && <HomeCollection products={pieces} />}
      {sizedPieces.length > 0 && <RoomChoice pieces={sizedPieces} />}
      <SpacesSection segments={segments} />
      <OrderSection />
      <VisionSection vision={vision} />
      <MissionSection mission={mission} />
    </>
  );
}
