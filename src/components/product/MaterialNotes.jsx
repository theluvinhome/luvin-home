/**
 * What the product is made of. `closeUp` enlarges the middle of the photo, where a table's top is.
 */
export default function MaterialNotes({ notes, image, closeUp = false }) {
  return (
    <section className="section-shell bg-cream" aria-labelledby="materials-heading">
      <div className={`site-container grid items-center gap-9 ${image ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-[4.5rem]" : ""}`}>
        {image && (
          <div className="aspect-[4/4.4] overflow-hidden rounded bg-linen">
            <img
              src={image.url}
              alt=""
              loading="lazy"
              className={`h-full w-full object-cover object-[50%_58%] ${closeUp ? "origin-[52%_36%] scale-[2.5]" : ""}`}
            />
          </div>
        )}
        <div>
          <h2 id="materials-heading" className="section-title">What it is made of</h2>
          <dl className="mt-8">
            {notes.map((note, index) => (
              <div key={index} className="border-t border-oat py-6">
                <dt className="font-display lining-nums text-[1.65rem] font-medium leading-tight text-cocoa">{note.title}</dt>
                <dd className="mt-2 max-w-xl whitespace-pre-line leading-7 text-umber">{note.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
