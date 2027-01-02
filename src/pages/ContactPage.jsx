import { useOutletContext, useSearchParams } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import PageHead from "../components/PageHead";
import ContactForm from "../components/form/ContactForm";
import { createWhatsAppLink, formatDeliveryArea, formatHours, formatWhatsAppDisplay } from "../config/contact";
import { segments as defaultSegments } from "../data/homeCopy";

function DetailRow({ label, children }) {
  if (!children) return null;
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-hair py-3.5">
      <dt className="text-umber">{label}</dt>
      <dd className="text-right text-[1rem] text-cocoa">{children}</dd>
    </div>
  );
}

export default function ContactPage() {
  const { siteSettings, faqs, homepage } = /** @type {any} */ (useOutletContext());
  const [searchParams] = useSearchParams();
  const segments = homepage?.segments?.length ? homepage.segments : defaultSegments;
  const whatsAppLink = createWhatsAppLink(siteSettings.defaultWhatsAppMessage, siteSettings.whatsAppNumber);
  const mapQuery = encodeURIComponent(siteSettings.businessAddress || siteSettings.brandName || "Luvin Home");
  const linkClass = "text-cocoa underline decoration-clay underline-offset-4 transition-colors hover:text-clay-strong";

  return (
    <section className="page-shell bg-cream">
      <div className="site-container">
        <PageHead
          items={[{ label: "Home", to: "/" }, { label: "Contact" }]}
          title={<>Let&apos;s talk about <em className="text-clay-strong">your space.</em></>}
          intro="Tell us a little about your space, or chat with us directly on WhatsApp."
        />
        <div className="grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-[4.5rem]">
          <div>
            <dl className="border-t border-hair">
              <DetailRow label="Hours">{formatHours(siteSettings.operatingHours)}</DetailRow>
              <DetailRow label="Delivery">{formatDeliveryArea(siteSettings.deliveryArea)}</DetailRow>
              <DetailRow label="WhatsApp">
                <a href={whatsAppLink} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {formatWhatsAppDisplay(siteSettings.whatsAppNumber)}
                </a>
              </DetailRow>
              {siteSettings.instagramUrl && (
                <DetailRow label="Instagram">
                  <a href={siteSettings.instagramUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {siteSettings.instagramUsername || "@luvinhome.id"}
                  </a>
                </DetailRow>
              )}
              <DetailRow label="Address">{siteSettings.businessAddress}</DetailRow>
              <DetailRow label="Email">{siteSettings.email}</DetailRow>
            </dl>
            <a href={whatsAppLink} target="_blank" rel="noopener noreferrer" className="btn-primary mt-7">
              <MessageCircle size={15} aria-hidden="true" /> Chat on WhatsApp
            </a>

            {siteSettings.businessAddress && (
              <div className="mt-8 aspect-[4/3] overflow-hidden rounded border border-hair">
                <iframe
                  title="Luvin Home Location"
                  src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          <ContactForm segments={segments} initialSegment={searchParams.get("segment") || ""} />
        </div>

        {faqs?.length > 0 && (
          <div className="mt-[4.75rem] border-t border-hair pt-12 lg:mt-28">
            <h2 className="section-title">Frequently asked questions</h2>
            <div className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
              {faqs.map((faq) => (
                <div key={faq.question}>
                  <h3 className="font-display text-[1.4rem] font-medium leading-snug text-cocoa">{faq.question}</h3>
                  <p className="mt-2 text-[0.97rem] leading-7 text-umber">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
