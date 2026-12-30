import { useMemo } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HomeCollection from "../components/home/HomeCollection";
import RoomHero from "../components/home/RoomHero";
import TableFit from "../components/home/TableFit";
import { heroOverlayValue, vision as defaultVision, mission as defaultMission, segments as defaultSegments, orderSteps, splitEmphasis, splitMissionLine } from "../data/homeCopy";
import { cmsImageSrcSet } from "../lib/cmsImage";
import { homeProducts, isListed } from "../lib/homeProducts";
import { usableTableSize } from "../lib/roomFit";
import { productSlug } from "../lib/slug";
import { step, useScrollReveal } from "../hooks/useScrollReveal";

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
      <p className={`eyebrow fade-up flex items-center gap-4 ${fullBleed ? "!text-gold-soft" : ""}`} style={step(0)}>
        <span className={`h-px w-10 ${fullBleed ? "bg-gold-soft" : "bg-clay"}`} aria-hidden="true" />
        <span>✦ {homepage.heroEyebrow}</span>
      </p>
      <h1
        className={`fade-up mt-6 font-display text-[clamp(2.75rem,5.4vw,4.625rem)] font-medium leading-[1.02] tracking-[-0.01em] ${fullBleed ? "max-w-[16ch] text-dark-text" : "max-w-[14ch] text-cocoa sm:max-w-[16ch]"}`}
        style={step(1)}
      >
        {before}
        {emphasis && <em className={`font-medium italic ${fullBleed ? "text-gold-soft" : "text-clay-strong"}`}>{emphasis}</em>}
        {after}
      </h1>
      <p className={`fade-up mt-7 max-w-xl text-[1.05rem] leading-8 sm:text-lg ${fullBleed ? "text-dark-text/90" : "text-umber"}`} style={step(2)}>
        {homepage.heroDescription}
      </p>
      <div className="fade-up mt-9 flex flex-wrap items-center gap-x-8 gap-y-5" style={step(3)}>
        <SmartLink
          to={homepage.heroPrimaryCtaTarget || "/products"}
          className={fullBleed ? "btn-primary !bg-cream !text-cocoa hover:!bg-linen" : "btn-primary"}
        >
          {homepage.heroPrimaryCtaLabel || "Explore the collection"}
          <ArrowRight size={15} aria-hidden="true" />
        </SmartLink>
        <Link to="/contact" className={fullBleed ? "link-gold !border-gold-soft !text-dark-text hover:!text-gold-soft" : "link-gold"}>
          Plan your space <span aria-hidden="true">→</span>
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
      <div className="site-container grid min-h-[calc(100svh-var(--header-h))] items-center gap-14 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-16">
        {text}

        <div className="fade-up group relative mx-auto w-full max-w-[26rem] lg:justify-self-center lg:pr-6" style={step(2)}>
          <div className="relative mx-auto w-full max-w-[26rem]">
            {/* A thin gold arch, offset behind the photo. */}
            <div className="arch absolute inset-0 translate-x-4 translate-y-4 border border-clay sm:translate-x-5 sm:translate-y-5" aria-hidden="true" />
            <div className="arch relative h-[26rem] overflow-hidden bg-linen sm:h-[33.75rem] lg:h-[min(33.75rem,64svh)]">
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
                className="media-zoom h-full w-full object-cover object-[58%_center]"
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
        <ol className="mt-8 grid gap-7 md:grid-cols-3 md:gap-11 lg:mt-10">
          {orderSteps.map((item, index) => (
            <li key={item.title} className="grid grid-cols-[2.9rem_1fr] md:block">
              <span className="row-span-2 font-display text-[2.5rem] font-medium leading-none text-clay [font-variant-numeric:lining-nums] md:text-5xl" aria-hidden="true">{index + 1}</span>
              <h3 className="mb-1.5 mt-1 font-display text-[1.6rem] font-medium leading-tight text-cocoa md:mt-3">{item.title}</h3>
              <p className="leading-7 text-umber">{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The vision as the heading of a dark band, with the mission below it: one column per letter of LUVIN. */
function BeliefSection({ vision, mission }) {
  return (
    <section id="vision" className="section-shell bg-cocoa text-dark-text" aria-labelledby="vision-heading">
      <div className="site-container">
        <h2 id="vision-heading" className="section-title max-w-[17em] !text-dark-text">{vision}</h2>
        <ol id="mission" className="content-gap grid gap-x-7 gap-y-7 lg:grid-cols-5 lg:gap-y-12">
          {mission.map((line, index) => {
            const { letter, lead, description } = splitMissionLine(line);
            return (
              <li key={`${index}-${line}`} className="grid grid-cols-[3.6rem_1fr] lg:block">
                <span className="row-span-2 font-display text-5xl font-medium leading-none text-gold-soft lg:text-[3.6rem]" aria-hidden="true">{letter}</span>
                <h3 className="mt-1.5 font-display text-2xl font-medium leading-tight text-dark-text lg:mt-3">{lead}</h3>
                {description && <p className="mt-1.5 leading-7 text-dark-muted">{description}</p>}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** The table shown in the "will it fit" section. The slug stays the same when a product is renamed. */
const FIT_TABLE_SLUG = "aurelia-131-sintered-stone-dining-table";

export default function HomePage() {
  const { homepage, products } = /** @type {any} */ (useOutletContext());

  useScrollReveal();

  const vision = homepage.vision || defaultVision;
  const mission = Array.isArray(homepage.mission) && homepage.mission.length ? homepage.mission : defaultMission;
  const segments = Array.isArray(homepage.segments) && homepage.segments.length ? homepage.segments : defaultSegments;
  const pieces = useMemo(() => homeProducts(products), [products]);
  const table = products.find((product) => productSlug(product) === FIT_TABLE_SLUG && isListed(product));
  const tableSize = usableTableSize(table);

  return (
    <>
      {homepage.heroStyle === "room"
        ? <RoomHero homepage={homepage} products={products} hasCollection={pieces.length > 0} />
        : <Hero homepage={homepage} />}
      {pieces.length > 0 && <HomeCollection products={pieces} />}
      {tableSize && <TableFit product={table} size={tableSize} />}
      <SpacesSection segments={segments} />
      <OrderSection />
      <BeliefSection vision={vision} mission={mission} />
    </>
  );
}
