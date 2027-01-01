import { Link } from "react-router-dom";

export default function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.95rem] leading-normal text-umber">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={item.label}>
            {index > 0 && <span className="mr-2.5 text-clay" aria-hidden="true">/</span>}
            {item.to && !isLast ? (
              <Link to={item.to} className="transition-colors hover:text-gold-deep">{item.label}</Link>
            ) : (
              <span aria-current={isLast ? "page" : undefined} className={isLast ? "font-normal text-cocoa" : undefined}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
