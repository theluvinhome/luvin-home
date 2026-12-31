import { useEffect, useRef } from "react";
import { Maximize2 } from "lucide-react";
import { swipeStep } from "../../lib/swipe";

const SETTLE_MS = 120;

/**
 * The product photos in one row that follows the finger, with small photos below it. The page owns which photo is
 * active, because a colour choice can change it too.
 */
export default function PhotoGallery({ images, active, name, onChoose, onOpen }) {
  const trackRef = useRef(null);
  const settleTimer = useRef(0);
  const swiped = useRef(false); // the visitor moved the row, so it is already in place
  const dragStart = useRef(null);
  const dragged = useRef(false);

  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  // A small photo or a colour was chosen: bring that photo into the frame.
  useEffect(() => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    const track = trackRef.current;
    const left = active * track.clientWidth;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left, behavior: reduced ? "instant" : "smooth" });
  }, [active]);

  // When the row stops on another photo, that one becomes active. Older iPhones do not report the end of a scroll;
  // there a short pause counts as the end.
  useEffect(() => {
    const track = trackRef.current;
    const settle = () => {
      const index = Math.round(track.scrollLeft / track.clientWidth);
      if (index === active || !images[index]) return;
      swiped.current = true;
      onChoose(index);
    };
    const settleSoon = () => {
      window.clearTimeout(settleTimer.current);
      settleTimer.current = window.setTimeout(settle, SETTLE_MS);
    };
    const reportsEnd = Reflect.has(window, "onscrollend");
    const type = reportsEnd ? "scrollend" : "scroll";
    const listener = reportsEnd ? settle : settleSoon;
    track.addEventListener(type, listener, { passive: true });
    return () => track.removeEventListener(type, listener);
  });

  // Fingers scroll the row by themselves; a mouse needs help to drag it.
  const onPointerDown = (event) => {
    dragged.current = false;
    dragStart.current = event.pointerType === "mouse" ? { x: event.clientX, y: event.clientY } : null;
  };
  const onPointerUp = (event) => {
    if (!dragStart.current) return;
    const direction = swipeStep(dragStart.current, { x: event.clientX, y: event.clientY });
    dragStart.current = null;
    if (!direction) return;
    dragged.current = true;
    if (images[active + direction]) onChoose(active + direction);
  };
  const open = (event) => {
    // Enter or Space (detail 0) always opens; the click that ends a drag does not.
    if (event.detail === 0 || !dragged.current) onOpen();
    dragged.current = false;
  };

  return (
    <>
      <div className="group relative">
        <div
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          className="photo-row flex aspect-[5/4] w-full overflow-x-auto overflow-y-hidden rounded-[1.25rem] border border-oat/80 bg-linen"
        >
          {images.map((image, index) => (
            <button
              key={image.url}
              type="button"
              onClick={open}
              tabIndex={index === active ? 0 : -1}
              aria-hidden={index !== active}
              aria-label="View larger image"
              className="block h-full w-full shrink-0 cursor-pointer overflow-hidden"
            >
              <img src={image.url} alt={image.altText || name} draggable={false} className="media-zoom-sm h-full w-full object-cover" />
            </button>
          ))}
        </div>
        <span className="pointer-events-none absolute right-4 top-4 inline-grid h-10 w-10 place-items-center rounded-full bg-cream/90 text-cocoa opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
          <Maximize2 size={16} aria-hidden="true" />
        </span>
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image.url}
              type="button"
              onClick={() => onChoose(index)}
              aria-label={`View image ${index + 1} of ${images.length}`}
              aria-current={index === active}
              className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border transition ${index === active ? "border-clay" : "border-oat opacity-70 hover:opacity-100"}`}
            >
              <img src={image.url} alt="" draggable={false} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
