import { Link } from "react-router-dom";
import PageHead from "../components/PageHead";
import { useContentQuery } from "../hooks/useContentQuery";
import { mergeServiceContent } from "../data/services";

export default function ServicesPage() {
  const { data } = useContentQuery({ type: "service" });
  const services = mergeServiceContent(data);

  return (
    <>
      <section className="page-shell bg-cream">
        <div className="site-container">
          <PageHead
            items={[{ label: "Home", to: "/" }, { label: "Services" }]}
            title="Our services"
            intro="From design consultation to full-scale project execution, our team walks alongside you through every stage of your space's journey."
          />
          <ul className="border-t border-oat">
            {services.map((service) => (
              <li key={service.slug} className="border-b border-oat">
                <Link to={`/services/${service.slug}`} className="group grid items-baseline gap-x-10 gap-y-1.5 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
                  <h2 className="font-display text-[1.9rem] font-medium leading-[1.1] text-cocoa transition-colors duration-200 group-hover:text-gold-deep">{service.name}</h2>
                  <p className="leading-7 text-umber">{service.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-shell bg-linen">
        <div className="site-container">
          <h2 className="section-title">
            Tell us about your space.
          </h2>
          <p className="mt-3.5 max-w-xl text-[1.05rem] leading-8 text-umber">
            Share what you have in mind and we will reply on WhatsApp or email.
          </p>
          <div className="mt-7">
            <Link to="/contact" className="btn-primary">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
