import { Link } from "react-router-dom";

export type PricingTier = {
  name: string;
  unit: string;
  price: string;
  photoCount?: string;
  description?: string;
  optionalServices: { name: string; price: string }[];
  buttonLabel: string;
  buttonAction: string;
  featured: boolean;
  published: boolean;
};

export type PricingContent = {
  hero: { eyebrow: string; title: string; copy: string };
  section: { eyebrow: string; title: string; copy: string };
  orderLabel: string;
  items: PricingTier[];
  pricingTitle: string;
  pricingNotes: string[];
};

export const PricingSection = ({
  content,
  orderUrl,
  logoUrl,
}: {
  content: PricingContent;
  orderUrl: string;
  logoUrl: string;
}) => (
  <section
    className="section pricing-section"
    id="packages"
    aria-labelledby="pricing-heading"
  >
    <div className="container">
      <div className="pricing-intro">
        <div className="section-heading">
          <p className="eyebrow">{content.section.eyebrow}</p>
          <h2 id="pricing-heading">{content.section.title}</h2>
          <p className="section-copy">{content.section.copy}</p>
        </div>
        <a
          className="pricing-order-banner"
          href={orderUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="pricing-order-logo">
            <img src={logoUrl} alt="" loading="lazy" />
          </span>
          <span>{content.orderLabel}</span>
        </a>
      </div>
      <div className="pricing-grid">
        {content.items
          .filter((item) => item.published)
          .map((item, index) => (
            <article
              className={`pricing-card${item.featured ? " is-featured" : ""}`}
              key={`${item.name}-${index}`}
            >
              <div className="pricing-tier-heading">
                <h3>{item.name}</h3>
                <p className="pricing-unit">{item.unit}</p>
              </div>
              <div className="pricing-base">
                <p className="package-price">{item.price}</p>
                {item.photoCount && (
                  <p className="pricing-photo-count">{item.photoCount}</p>
                )}
              </div>
              {item.description && (
                <p className="pricing-description">{item.description}</p>
              )}
              {item.optionalServices.length > 0 && (
                <dl className="pricing-services">
                  {item.optionalServices.map((service, serviceIndex) => (
                    <div key={`${service.name}-${serviceIndex}`}>
                      <dt>{service.name}</dt>
                      <dd>{service.price}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {item.buttonAction === "quote" ? (
                <Link className="button pricing-book" to="/contact">
                  {item.buttonLabel}
                </Link>
              ) : (
                <a
                  className="button pricing-book"
                  href={orderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.buttonLabel}
                </a>
              )}
            </article>
          ))}
      </div>
    </div>
  </section>
);
