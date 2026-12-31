import { serviceLinks } from "../data/services.js";
import { productSlug } from "./slug.js";

const PAGES = {
  "/products": "Products",
  "/services": "Services",
  "/contact": "Contact",
  "/wishlist": "Saved Products",
  "/compare": "Compare Products",
  "/projects": "Projects",
  "/blog": "Blog",
};

/**
 * The browser tab's title for a page. The homepage, and a page without a name of its own, keep the site's title.
 * @param {string} pathname
 * @param {{products?: any[], siteTitle: string, brand?: string}} site
 */
export function pageTitle(pathname, { products = [], siteTitle, brand = "Luvin Home" }) {
  const path = pathname.replace(/\/+$/, "");
  const [, section, slug] = path.split("/");
  let name = PAGES[path];
  if (section === "products" && slug) name = products.find((product) => productSlug(product) === slug)?.name;
  if (section === "services" && slug) name = serviceLinks.find((service) => service.slug === slug)?.name;
  return name ? `${name} | ${brand}` : siteTitle;
}
