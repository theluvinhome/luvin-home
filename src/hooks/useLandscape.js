import { useEffect, useState } from "react";
import { cmsImageUrl } from "../lib/cmsImage";
import { isLandscape, landscapeFromUrl } from "../lib/homeProducts";

/** Landscape per photo url. Most file names carry the size; the others are measured once, from the smallest file. */
export function useLandscape(products) {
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
