import { cmsImageUrl } from "./cmsImage.js";

export const MAX_HOME_PRODUCTS = 6;

/** Products a visitor may see in a list. */
export const isListed = (product) => product.status !== "draft" && product.status !== "archived";

/**
 * The homepage's products: the ones marked "Feature this product", in their sort order. When none is marked,
 * the first products of the catalogue are shown, so the homepage is never without products.
 */
export function homeProducts(products) {
  const listed = products.filter(isListed);
  const featured = listed.filter((product) => product.featured);
  return [...(featured.length ? featured : listed)]
    .sort((a, b) => (a.displayOrder ?? 100) - (b.displayOrder ?? 100))
    .slice(0, MAX_HOME_PRODUCTS);
}

export const isLandscape = (width, height) => width > height * 1.1;

/** Whether a product photo is landscape, read from the size in its file name; null when the name has none. */
export function landscapeFromUrl(image) {
  const size = cmsImageUrl(image).match(/-(\d{3,5})x(\d{3,5})-/);
  return size ? isLandscape(Number(size[1]), Number(size[2])) : null;
}

/** Landscape photos first; within each shape the given order stays. */
export const landscapeFirst = (products, landscape) => [...products.filter((product) => landscape(product)), ...products.filter((product) => !landscape(product))];

/** The first products that together fill one row: a landscape photo takes two columns, a portrait photo one. */
export function fillRow(products, landscape, columns = 4) {
  let free = columns;
  return products.filter((product) => {
    const span = landscape(product) ? 2 : 1;
    if (span > free) return false;
    free -= span;
    return true;
  });
}
