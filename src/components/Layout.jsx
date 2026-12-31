import { useEffect, useLayoutEffect, useRef } from "react";
import { Outlet, useLocation, useSearchParams } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import FloatingWhatsApp from "./FloatingWhatsApp";
import { createWhatsAppLink } from "../config/contact";
import { askMessage } from "../lib/ask";
import { productSlug } from "../lib/slug";
import { pageTitle } from "../lib/pageTitle";
import { useCmsContent, useHomepageSeo } from "../hooks/useCmsContent";
import { useCanonicalUrl } from "../hooks/useCanonicalUrl";
import { SavedProductsProvider } from "../context/SavedProductsContext";
import { getScenarioContent } from "../data/devWorstCase";
import DevDataToggle from "../dev/DevDataToggle";

const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Every route change starts at the top (before paint, while the new page is still fading in, so there is no
 * visible jump). A visit to /contact?segment=... then scrolls smoothly to the inquiry form, and a link to a part
 * of a page (/products/...#room-fit) scrolls to that part. That part may only exist once the content has arrived,
 * so it is looked for again when `content` changes, unless the visitor has already scrolled.
 */
function useRouteScroll(content) {
  const { pathname, search, hash, key } = useLocation();
  const handledLink = useRef("");
  const wantsForm = pathname === "/contact" && new URLSearchParams(search).has("segment");

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    if (!wantsForm) return undefined;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById("inquiry-form")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [wantsForm, pathname, search]);

  useEffect(() => {
    // Plain #links on one page all share the key "default", so the hash is part of what was handled.
    const link = key + hash;
    if (!hash || handledLink.current === link) return undefined;
    const target = document.getElementById(hash.slice(1));
    if (!target) return undefined;
    const frame = window.requestAnimationFrame(() => {
      handledLink.current = link;
      if (window.scrollY === 0) target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash, key, content]);
}

export default function Layout() {
  const content = useCmsContent();
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  useRouteScroll(content);

  // Dev-only data switch: ?data=worst|empty|one|many. Swaps the data at the
  // same boundary the CMS uses, so what breaks is the component, not an edit.
  const scenario = import.meta.env.DEV ? getScenarioContent(params.get("data")) : null;
  const data = scenario ? { ...content, ...scenario } : content;

  const { siteSettings, collections } = data;
  const whatsAppLink = createWhatsAppLink(siteSettings.defaultWhatsAppMessage, siteSettings.whatsAppNumber);
  // On a product page the phone bar asks about that product instead of the collection in general.
  const productPage = pathname.match(/^\/products\/([^/]+)\/?$/);
  const product = productPage && data.products.find((item) => productSlug(item) === productPage[1]);
  const floatingLink = product ? createWhatsAppLink(askMessage(product), siteSettings.whatsAppNumber) : whatsAppLink;

  useHomepageSeo(siteSettings);
  const title = pageTitle(pathname, { products: data.products, siteTitle: siteSettings.seoDefaultTitle || document.title });
  useEffect(() => {
    document.title = title;
  }, [title]);
  useCanonicalUrl();

  return (
    <SavedProductsProvider>
      <Navbar siteSettings={siteSettings} collections={collections} whatsAppLink={whatsAppLink} />
      <main key={pathname} className="page-fade">
        <Outlet context={data} />
      </main>
      <Footer siteSettings={siteSettings} whatsAppLink={whatsAppLink} />
      <FloatingWhatsApp whatsAppLink={floatingLink} />
      {import.meta.env.DEV && <DevDataToggle />}
    </SavedProductsProvider>
  );
}
