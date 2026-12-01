import { ArrowRight, ChevronDown, MapPin, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { getRequestLocale } from "@/lib/server-locale";
import { localizedHref, messages } from "@/lib/i18n";

const featuredProperties = [
  {
    title: "Oak House",
    location: "Richmond, London",
    price: "£2,850,000",
    listingType: "For sale" as const,
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=88",
    bedrooms: 5,
    bathrooms: 4,
    area: "3,640 sq ft",
    slug: "oak-house",
  },
  {
    title: "The Foundry",
    location: "Clifton, Bristol",
    price: "£1,650,000",
    listingType: "For sale" as const,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=88",
    bedrooms: 4,
    bathrooms: 3,
    area: "2,810 sq ft",
    slug: "the-foundry",
  },
  {
    title: "Riverside Apartment",
    location: "Chelsea, London",
    price: "£5,750 pcm",
    listingType: "For rent" as const,
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=88",
    bedrooms: 3,
    bathrooms: 2,
    area: "1,480 sq ft",
    slug: "riverside-apartment",
  },
];

const locations = [
  {
    name: "London",
    count: "286 properties",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Surrey",
    count: "142 properties",
    image: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Cotswolds",
    count: "98 properties",
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=85",
  },
];

export default async function Home() {
  const locale = await getRequestLocale();
  const text = messages[locale].home;
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section" aria-labelledby="hero-heading">
          <div className="hero-image" aria-hidden="true">
            <Image
              src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2000&q=90"
              alt=""
              fill
              priority
              sizes="100vw"
            />
            <div className="hero-overlay" />
          </div>

          <div className="hero-content">
            <p className="hero-kicker">{text.kicker}</p>
            <h1 id="hero-heading">{text.titleA}<br />{text.titleB} <em>{text.titleC}</em></h1>
            <p className="hero-description">
              {text.description}
            </p>

            <form className="property-search" action={localizedHref("/properties", locale)} method="get">
              <div className="search-location">
                <MapPin size={19} aria-hidden="true" />
                <label>
                  <span>{text.location}</span>
                  <input name="location" placeholder={text.place} />
                </label>
              </div>

              <label className="search-select">
                <span>{text.looking}</span>
                <span className="select-wrap">
                  <select name="listing_type" defaultValue="buy">
                    <option value="FOR_SALE">{messages[locale].search.sale}</option>
                    <option value="TO_RENT">{messages[locale].search.rent}</option>
                  </select>
                  <ChevronDown size={16} aria-hidden="true" />
                </span>
              </label>

              <label className="search-select">
                <span>{text.propertyType}</span>
                <span className="select-wrap">
                  <select name="property_type" defaultValue="">
                    <option value="">{text.anyType}</option>
                    <option value="house">{text.house}</option>
                    <option value="apartment">{text.apartment}</option>
                    <option value="bungalow">{text.bungalow}</option>
                  </select>
                  <ChevronDown size={16} aria-hidden="true" />
                </span>
              </label>

              <label className="search-select">
                <span>{text.price}</span>
                <span className="select-wrap">
                  <select name="max_price" defaultValue="">
                    <option value="">{text.anyPrice}</option>
                    <option value="500000">{text.up500}</option>
                    <option value="1000000">{text.up1000}</option>
                    <option value="2500000">{text.up2500}</option>
                  </select>
                  <ChevronDown size={16} aria-hidden="true" />
                </span>
              </label>

              <button type="submit" className="search-submit" aria-label="Find properties">
                <Search size={19} aria-hidden="true" />
                <span>{text.find}</span>
              </button>
            </form>
          </div>
        </section>

        <section className="trust-strip" aria-label={text.highlights}>
          <div><strong>1,200+</strong><span>{text.curated}</span></div>
          <div><strong>36</strong><span>{text.markets}</span></div>
          <div><strong>98%</strong><span>{text.satisfaction}</span></div>
          <div><strong>12 yrs</strong><span>{text.expertise}</span></div>
        </section>

        <section className="featured-section" aria-labelledby="featured-heading">
          <div className="section-heading">
            <div>
              <p className="section-kicker">{text.selection}</p>
              <h2 id="featured-heading">{text.featured}</h2>
            </div>
            <Link href={localizedHref("/properties", locale)} className="section-link">
              {text.viewAll} <ArrowRight size={17} />
            </Link>
          </div>
          <div className="property-grid">
            {featuredProperties.map((property) => (
              <PropertyCard key={property.slug} {...property} locale={locale} />
            ))}
          </div>
        </section>

        <section className="locations-section" aria-labelledby="locations-heading">
          <div className="locations-heading">
            <p className="section-kicker">{text.neighbourhoods}</p>
            <h2 id="locations-heading">{text.belonging}</h2>
          </div>
          <div className="location-grid">
            {locations.map((location) => (
              <Link
                href={localizedHref(`/properties?city=${encodeURIComponent(location.name)}`, locale)}
                className="location-card"
                key={location.name}
              >
                <Image src={location.image} alt={`${location.name} neighbourhood`} fill sizes="(max-width: 640px) 100vw, 33vw" />
                <span className="location-shade" />
                <span className="location-copy">
                  <strong>{location.name}</strong>
                  <small>{locale === "fr" ? location.count.replace("properties", "biens") : location.count}</small>
                </span>
                <span className="location-arrow" aria-hidden="true"><ArrowRight size={18} /></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="editorial-section" aria-labelledby="editorial-heading">
          <div className="editorial-image">
            <Image
              src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1400&q=88"
              alt="Property adviser welcoming a client"
              fill
              sizes="(max-width: 900px) 100vw, 55vw"
            />
          </div>
          <div className="editorial-copy">
            <p className="section-kicker">{text.personal}</p>
            <h2 id="editorial-heading">{text.advice}<br />{text.pressure}</h2>
            <p>
              {text.adviceText}
            </p>
            <Link href={localizedHref("/pages/about", locale)} className="editorial-link">
              {text.discover} <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        <section className="cta-section" aria-labelledby="cta-heading">
          <div>
            <p className="section-kicker">{text.ready}</p>
            <h2 id="cta-heading">{text.move}</h2>
          </div>
          <Link href={localizedHref("/pages/contact", locale)} className="cta-button">
            {text.speak} <ArrowRight size={18} />
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
