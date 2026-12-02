import type { FormEvent, ReactNode } from "react";
import { useEffect, useId, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";
import {
  Building2,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Film,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  Pause,
  Phone,
  Plane,
  Play,
  ScanLine,
  X,
} from "lucide-react";
import settings from "./content/settings.json";
import home from "./content/home.json";
import slideshow from "./content/slideshow.json";
import packages from "./content/packages.json";
import services from "./content/services.json";
import residential from "./content/residential.json";
import commercial from "./content/commercial.json";
import contact from "./content/contact.json";
import residentialPhotos from "./content/residential-gallery.json";
import commercialPhotos from "./content/commercial-gallery.json";
import { mediaUrl } from "./lib/media.mjs";
import "./site.css";

type Heading = { eyebrow: string; title: string; copy: string };
type Photo = { src: string; alt: string };
type Service = (typeof services.items)[number];
const asset = (path: string) => mediaUrl(path, import.meta.env.BASE_URL);
const phoneUrl = `tel:${settings.phone.replace(/[^\d+]/g, "")}`;
const emailUrl = `mailto:${settings.email}`;
const visibleServices = services.items.filter((item) => item.published);
const icons = {
  camera: Camera,
  film: Film,
  plane: Plane,
  scan: ScanLine,
  building: Building2,
  megaphone: Megaphone,
};
const navigation = [
  { label: settings.navigation.home, path: "/" },
  { label: settings.navigation.residential, path: "/residential" },
  { label: settings.navigation.packages, path: "/packages" },
  { label: settings.navigation.commercial, path: "/commercial" },
  { label: settings.navigation.contact, path: "/contact" },
];

const OrderLink = ({
  children,
  secondary = false,
}: {
  children?: ReactNode;
  secondary?: boolean;
}) => (
  <a
    className={`button ${secondary ? "button-outline" : "button-primary"}`}
    href={settings.orderUrl}
    target="_blank"
    rel="noopener noreferrer"
  >
    {children ?? settings.buttons.orderOnline}
  </a>
);

const HeadingBlock = ({ eyebrow, title, copy }: Heading) => (
  <div className="section-heading">
    <p className="eyebrow">{eyebrow}</p>
    <h2>{title}</h2>
    <p className="section-copy">{copy}</p>
  </div>
);

const RouteReset = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const SiteFrame = ({ children }: { children: ReactNode }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner container">
          <Link
            to="/"
            aria-label={`${settings.businessName} home`}
            className="brand-logo"
          >
            <img src={asset(settings.logo)} alt={settings.businessName} />
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <NavLink key={item.path} to={item.path} end={item.path === "/"}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-order">
            <OrderLink>{settings.buttons.orderNow}</OrderLink>
          </div>
          <button
            type="button"
            className="icon-button menu-toggle"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
        {mobileOpen && (
          <nav
            id="mobile-navigation"
            className="mobile-nav"
            aria-label="Mobile navigation"
          >
            {navigation.map((item) => (
              <NavLink key={item.path} to={item.path} end={item.path === "/"}>
                {item.label}
              </NavLink>
            ))}
            <OrderLink>{settings.buttons.orderNow}</OrderLink>
          </nav>
        )}
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <Link to="/" className="brand-logo footer-logo">
              <img
                src={asset(settings.footerLogo)}
                alt={settings.businessName}
                loading="lazy"
              />
            </Link>
            <p className="footer-description">{settings.footerDescription}</p>
          </div>
          <nav className="footer-nav" aria-label="Footer navigation">
            {navigation.slice(1).map((item) => (
              <Link key={item.path} to={item.path}>
                {item.label}
              </Link>
            ))}
          </nav>
          <address>
            <strong>{settings.ownerName}</strong>
            <span>{settings.ownerRole}</span>
            <span>{settings.location}</span>
            <a href={phoneUrl}>{settings.phone}</a>
            <a href={emailUrl}>{settings.email}</a>
          </address>
        </div>
        <div className="footer-credit">
          <p>
            &copy; {new Date().getFullYear()} {settings.businessName}.{" "}
            {settings.copyright}
          </p>
          <p>
            Built by{" "}
            <a
              href="https://sitesbycollier.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Sites By Collier
            </a>
          </p>
        </div>
      </footer>
    </>
  );
};

const Hero = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [manualPlay, setManualPlay] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const images = slideshow.images;
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  const rotating =
    (home.hero.autoRotate || manualPlay) && !paused && !reducedMotion && images.length > 1;
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % images.length),
      home.hero.intervalSeconds * 1000,
    );
    return () => window.clearInterval(timer);
  }, [rotating, images.length]);
  const move = (direction: number) => {
    setPaused(true);
    setActive(
      (current) => (current + direction + images.length) % images.length,
    );
  };
  return (
    <section
      className="hero"
      aria-label="Featured property photography"
      aria-roledescription="carousel"
    >
      <div className="hero-images">
        {images.map((image, index) => (
          <img
            key={`${image.src}-${index}`}
            src={asset(image.src)}
            alt={image.alt}
            aria-hidden={active !== index}
            loading="eager"
            className={active === index ? "is-active" : ""}
          />
        ))}
      </div>
      <div className="hero-shade" />
      <div className="container hero-content">
        <p className="eyebrow">{home.hero.eyebrow}</p>
        <h1>{home.hero.title}</h1>
        <p>{home.hero.copy}</p>
        <div className="button-row">
          <OrderLink />
          <Link className="button button-light-outline" to="/packages">
            {settings.buttons.viewPackages}
          </Link>
        </div>
      </div>
      <div className="container hero-bottom">
        <p>{home.hero.caption}</p>
        {images.length > 1 && (
          <div className="slideshow-controls">
            <button
              type="button"
              className="icon-button"
              title="Previous image"
              aria-label="Previous image"
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <span
              className="slide-count"
              aria-live={rotating ? "off" : "polite"}
            >
              {active + 1} / {images.length}
            </span>
            <button
              type="button"
              className="icon-button"
              title="Next image"
              aria-label="Next image"
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
            <button
              type="button"
              className="icon-button"
              title={rotating ? "Pause slideshow" : "Play slideshow"}
              aria-label={rotating ? "Pause slideshow" : "Play slideshow"}
              aria-pressed={!rotating}
              onClick={() => {
                setReducedMotion(false);
                setPaused(rotating);
              setManualPlay(!rotating);
              }}
            >
              {rotating ? <Pause /> : <Play />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

const PricingCard = ({ item }: { item: (typeof packages.items)[number] }) => {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <article className={`pricing-card ${expanded ? "is-open" : ""}`}>
      <img
        className="pricing-photo"
        src={asset(item.image)}
        alt={item.imageAlt}
        loading="lazy"
      />
      <div className="pricing-cover">
        <h3>{item.name}</h3>
      </div>
      <button
        type="button"
        className="icon-button pricing-toggle"
        aria-label={`Pricing for ${item.name}`}
        title={`Pricing for ${item.name}`}
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <X /> : <CircleDollarSign />}
      </button>
      <div id={id} className="pricing-panel">
        <h3>{item.name}</h3>
        <p className="package-price">{item.price}</p>
        <p>{item.copy}</p>
        {item.features.length > 0 && (
          <ul className="check-list">
            {item.features.map((feature, index) => (
              <li key={index}>
                <Check aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
        )}
        <OrderLink>{settings.buttons.startOrder}</OrderLink>
      </div>
    </article>
  );
};

const PackagesSection = () => (
  <section className="section pricing-section" id="packages">
    <div className="container">
      <HeadingBlock {...packages.section} />
      <div className="pricing-grid">
        {packages.items
          .filter((item) => item.published)
          .map((item, index) => (
            <PricingCard key={`${item.name}-${index}`} item={item} />
          ))}
      </div>
      <div className="button-row centered">
        <OrderLink>{settings.buttons.startOrder}</OrderLink>
        <Link className="button button-outline" to="/contact">
          {settings.buttons.requestQuote}
        </Link>
      </div>
    </div>
  </section>
);

const ServiceCards = ({ items = visibleServices }: { items?: Service[] }) => (
  <div className="service-grid">
    {items.map((item) => {
      const Icon = icons[item.icon as keyof typeof icons] ?? Camera;
      return (
        <Link
          className="service-card"
          to={`/services/${item.slug}`}
          key={item.slug}
        >
          <div className="service-photo">
            <img src={asset(item.image)} alt={item.imageAlt} loading="lazy" />
          </div>
          <div className="service-copy">
            <Icon aria-hidden="true" />
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <span>{settings.buttons.learnMore}</span>
          </div>
        </Link>
      );
    })}
  </div>
);

const HomePage = () => (
  <>
    <Hero />
    <PackagesSection />
    <section className="section" id="services">
      <div className="container">
        <HeadingBlock {...home.services} />
        <ServiceCards />
      </div>
    </section>
    <section className="section muted-section">
      <div className="container">
        <HeadingBlock {...home.portfolio} />
        <div className="portfolio-links">
          <Link to="/residential">
            <img
              src={asset(home.portfolio.residentialImage)}
              alt={home.portfolio.residentialAlt}
              loading="lazy"
            />
            <h3>{home.portfolio.residentialTitle}</h3>
            <p>{home.portfolio.residentialCopy}</p>
            <span>{settings.buttons.viewWork}</span>
          </Link>
          <Link to="/commercial">
            <img
              src={asset(home.portfolio.commercialImage)}
              alt={home.portfolio.commercialAlt}
              loading="lazy"
            />
            <h3>{home.portfolio.commercialTitle}</h3>
            <p>{home.portfolio.commercialCopy}</p>
            <span>{settings.buttons.viewWork}</span>
          </Link>
        </div>
      </div>
    </section>
    <section className="section">
      <div className="container benefits-grid">
        <HeadingBlock {...home.benefits} />
        <ul className="check-list">
          {home.benefits.items.map((item, index) => (
            <li key={index}>
              <Check aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  </>
);

const PageHero = ({
  eyebrow,
  title,
  copy,
  children,
}: Heading & { children?: ReactNode }) => (
  <section className="page-hero">
    <div className="container">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{copy}</p>
      {children && <div className="button-row centered">{children}</div>}
    </div>
  </section>
);

const Gallery = ({ heading, images }: { heading: Heading; images: Photo[] }) =>
  images.length === 0 ? null : (
    <section className="section">
      <div className="container">
        <HeadingBlock {...heading} />
        <div className="photo-grid">
          {images.map((image, index) => (
            <figure key={`${image.src}-${index}`}>
              <a
                href={asset(image.src)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View full image: ${image.alt}`}
              >
                <img src={asset(image.src)} alt={image.alt} loading="lazy" />
              </a>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );

const CategoryPage = ({
  category,
}: {
  category: "residential" | "commercial";
}) => {
  const content = category === "residential" ? residential : commercial;
  const gallery =
    category === "residential" ? residentialPhotos : commercialPhotos;
  return (
    <>
      <PageHero {...content.hero}>
        <OrderLink />
        <Link
          className="button button-light-outline"
          to={category === "residential" ? "/packages" : "/contact"}
        >
          {category === "residential"
            ? settings.buttons.viewPackages
            : settings.buttons.requestQuote}
        </Link>
      </PageHero>
      <section className="section">
        <div className="container">
          <div className="benefits-grid">
            <HeadingBlock {...content.intro} />
            <ul className="check-list">
              {content.highlights.map((item, index) => (
                <li key={index}>
                  <Check aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <ServiceCards
            items={visibleServices.filter((item) => item.category === category)}
          />
        </div>
      </section>
      <Gallery heading={content.gallery} images={gallery.images} />
    </>
  );
};

const PricingNotes = () => (
  <div className="pricing-notes">
    <h2>{packages.pricingTitle}</h2>
    <ul className="check-list">
      {packages.pricingNotes.map((note, index) => (
        <li key={index}>
          <Check aria-hidden="true" />
          {note}
        </li>
      ))}
    </ul>
  </div>
);
const PackagesPage = () => (
  <>
    <PageHero {...packages.hero}>
      <OrderLink />
    </PageHero>
    <PackagesSection />
    <section className="section muted-section">
      <div className="container">
        <PricingNotes />
      </div>
    </section>
  </>
);
const ServicesPage = () => (
  <>
    <PageHero {...home.services} />
    <section className="section">
      <div className="container">
        <ServiceCards />
      </div>
    </section>
  </>
);

const ServicePage = () => {
  const { slug } = useParams();
  const item = visibleServices.find((service) => service.slug === slug);
  if (!item) return <Navigate to="/services" replace />;
  return (
    <>
      <PageHero
        eyebrow={
          item.category === "commercial"
            ? settings.navigation.commercial
            : settings.navigation.residential
        }
        title={item.title}
        copy={item.description}
      >
        <OrderLink />
        <Link className="button button-light-outline" to="/contact">
          {settings.buttons.requestQuote}
        </Link>
      </PageHero>
      <section className="section">
        <div className="container service-detail">
          <div>
            <Link className="text-link" to="/services">
              {settings.buttons.backToServices}
            </Link>
            {item.body.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
            <h2>{settings.buttons.includes}</h2>
            <ul className="check-list">
              {item.features.map((feature, index) => (
                <li key={index}>
                  <Check aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link className="button button-outline" to="/packages">
              {settings.buttons.comparePackages}
            </Link>
          </div>
          <img src={asset(item.image)} alt={item.imageAlt} />
        </div>
      </section>
    </>
  );
};

const ContactDetails = () => (
  <div className="contact-details">
    <div>
      <MapPin aria-hidden="true" />
      <h2>{settings.businessName}</h2>
      <p>
        {settings.ownerName}, {settings.ownerRole}
      </p>
      <p>{settings.location}</p>
    </div>
    <a href={phoneUrl}>
      <Phone aria-hidden="true" />
      {settings.phone}
    </a>
    <a href={emailUrl}>
      <Mail aria-hidden="true" />
      {settings.email}
    </a>
  </div>
);

const Inquiry = () => {
  const [opened, setOpened] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const text = ["Name", "Email", "Phone", "Property", "Message"]
      .map((label) => `${label}: ${values.get(label) || ""}`)
      .join("\n\n");
    window.location.href = `${emailUrl}?subject=${encodeURIComponent(contact.emailSubject)}&body=${encodeURIComponent(text)}`;
    setOpened(true);
  };
  return (
    <form className="inquiry-form" onSubmit={submit}>
      <h2>{contact.inquiryTitle}</h2>
      <p>{contact.inquiryCopy}</p>
      <div className="form-grid">
        <label>
          Your name
          <input name="Name" autoComplete="name" required maxLength={100} />
        </label>
        <label>
          Email
          <input
            name="Email"
            type="email"
            autoComplete="email"
            required
            maxLength={200}
          />
        </label>
        <label>
          Phone
          <input name="Phone" type="tel" autoComplete="tel" maxLength={50} />
        </label>
        <label>
          Property address
          <input
            name="Property"
            autoComplete="street-address"
            maxLength={250}
          />
        </label>
        <label className="full-width">
          Message
          <textarea name="Message" rows={5} required maxLength={1500} />
        </label>
      </div>
      <button type="submit" className="button button-dark">
        <Mail aria-hidden="true" />
        {settings.buttons.openEmail}
      </button>
      <p className="form-note">
        {opened
          ? "Complete and send your message in your email app. If it did not open, use the email link on this page."
          : "Opens your email app with these details. Your message is sent when you press Send there."}
      </p>
    </form>
  );
};

const ContactPage = () => (
  <>
    <PageHero {...contact.hero} />
    <section className="section">
      <div className="container contact-grid">
        <ContactDetails />
        <Inquiry />
      </div>
    </section>
  </>
);
const BookingPage = () => (
  <>
    <PageHero {...contact.bookingHero}>
      <OrderLink />
      <a className="button button-light-outline" href={phoneUrl}>
        <Phone aria-hidden="true" />
        {settings.phone}
      </a>
    </PageHero>
    <section className="section">
      <div className="container contact-grid">
        <div>
          <ContactDetails />
          <PricingNotes />
        </div>
        <img
          className="booking-image"
          src={asset(contact.bookingImage)}
          alt={contact.bookingImageAlt}
        />
      </div>
    </section>
  </>
);

export const App = () => (
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <RouteReset />
    <SiteFrame>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/residential"
          element={<CategoryPage category="residential" />}
        />
        <Route
          path="/commercial"
          element={<CategoryPage category="commercial" />}
        />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServicePage />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/book-a-shoot" element={<BookingPage />} />
        <Route
          path="/photography"
          element={<Navigate to="/services/photography" replace />}
        />
        <Route
          path="/video"
          element={<Navigate to="/services/video" replace />}
        />
        <Route
          path="/aerials"
          element={<Navigate to="/services/aerials" replace />}
        />
        <Route
          path="/matterport"
          element={<Navigate to="/services/matterport" replace />}
        />
        <Route
          path="/media-marketing"
          element={<Navigate to="/services/marketing" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </SiteFrame>
  </BrowserRouter>
);
