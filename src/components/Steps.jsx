/** Numbered steps in a row, stacked on phones. */
export default function Steps({ items, className = "" }) {
  return (
    <ol className={`grid gap-7 md:gap-11 ${items.length === 4 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"} ${className}`}>
      {items.map((item, index) => (
        <li key={item.title} className="grid grid-cols-[2.9rem_1fr] md:block">
          <span className="row-span-2 font-display text-[2.5rem] font-medium leading-none text-clay [font-variant-numeric:lining-nums] md:text-5xl" aria-hidden="true">{index + 1}</span>
          <h3 className="mb-1.5 mt-1 font-display text-[1.6rem] font-medium leading-tight text-cocoa md:mt-3">{item.title}</h3>
          <p className="leading-7 text-umber">{item.text}</p>
        </li>
      ))}
    </ol>
  );
}
