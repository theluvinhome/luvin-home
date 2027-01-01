/** Delivery, assembly and warranty. Only the filled ones are passed in. */
export default function ServiceNotes({ notes }) {
  return (
    <section className="section-shell bg-cocoa text-dark-text" aria-labelledby="service-heading">
      <div className="site-container">
        <h2 id="service-heading" className="section-title !text-dark-text">From our place to yours</h2>
        <dl className="mt-9 grid gap-8 md:auto-cols-fr md:grid-flow-col md:gap-12">
          {notes.map(([title, text]) => (
            <div key={title}>
              <dt className="font-display text-[1.6rem] font-medium leading-tight text-gold-soft">{title}</dt>
              <dd className="mt-2.5 max-w-md whitespace-pre-line leading-7 text-dark-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
