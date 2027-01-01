import { useMemo } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageHead from "../components/PageHead";
import Steps from "../components/Steps";
import ConsultationForm from "../components/form/ConsultationForm";
import { useContentQuery } from "../hooks/useContentQuery";
import { cmsImageSrcSet, cmsImageUrl } from "../lib/cmsImage";
import { mergeServiceContent } from "../data/services";

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const { siteSettings } = /** @type {any} */ (useOutletContext());
  const { data } = useContentQuery({ type: "service", slug });

  const service = useMemo(() => {
    const merged = mergeServiceContent(data ? [data] : []);
    return merged.find((item) => item.slug === slug);
  }, [data, slug]);

  if (!service) {
    return (
      <section className="page-shell flex min-h-[60vh] items-center bg-cream">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow">404</p>
          <h1 className="section-title head-gap">Service not found.</h1>
          <Link to="/services" className="btn-primary mt-8">
            Back to Services <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  const heroUrl = cmsImageUrl(service.heroImage, { width: 1600 });

  return (
    <>
      <section className="page-shell bg-cream">
        <div className="site-container">
          <PageHead
            items={[{ label: "Home", to: "/" }, { label: "Services", to: "/services" }, { label: service.name }]}
            title={service.name}
            intro={service.summary}
          />

          {heroUrl && (
            <div className="mb-12 aspect-[21/9] overflow-hidden rounded bg-linen lg:mb-16">
              <img
                src={heroUrl}
                srcSet={cmsImageSrcSet(service.heroImage, [800, 1200, 1600])}
                sizes="(min-width: 1200px) 1136px, 100vw"
                alt={service.heroImage?.altText || service.name}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          {service.processSteps?.length > 0 && (
            <>
              <h2 className="sr-only">How we work</h2>
              <Steps items={service.processSteps.map(({ title, description }) => ({ title, text: description }))} />
            </>
          )}
        </div>
      </section>

      <section className="section-shell bg-linen">
        <div className="site-container">
          <h2 className="section-title">
            Tell us about your space.
          </h2>
          <div className="mt-10 max-w-2xl">
            <ConsultationForm
              serviceName={service.name}
              serviceSlug={service.slug}
              whatsAppNumber={siteSettings.whatsAppNumber}
            />
          </div>
        </div>
      </section>
    </>
  );
}
