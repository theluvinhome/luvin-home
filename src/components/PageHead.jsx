import Breadcrumb from "./Breadcrumb";

/** The top of every inner page: path, title and one sentence, always at the same height. `children` sits beside them. */
export default function PageHead({ items, title, intro = "", children = null }) {
  return (
    <header className="mb-9 lg:mb-14">
      <Breadcrumb items={items} />
      <div className="mt-[1.375rem] flex flex-col justify-between gap-x-12 gap-y-6 md:flex-row md:items-start">
        <div>
          <h1 className="section-title">{title}</h1>
          {intro && <p className="mt-3.5 max-w-[38em] text-[1.05rem] leading-8 text-umber">{intro}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}
