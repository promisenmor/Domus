import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Bath, BedDouble, MapPin, Search } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ContentError } from "@/components/content/ContentError";
import { getProperties } from "@/lib/api/content";
import type { PublicProperty } from "@/types/content";
import { getRequestLocale } from "@/lib/server-locale";
import { localizedHref, messages } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return locale === "fr"
    ? { title: "Biens à vendre et à louer | Domus", description: "Recherchez des biens à vendre et à louer avec Domus." }
    : { title: "Properties for sale and rent | Domus", description: "Search and filter homes for sale and rent with Domus." };
}

type SearchParams = Record<string, string | string[] | undefined>;
const propertyTypes = ["HOUSE", "APARTMENT", "BUNGALOW", "COMMERCIAL", "LAND", "OTHER"];
const listingTypes = ["FOR_SALE", "TO_RENT"];

function paramValue(params: SearchParams, key: string) {
  const value = params[key];
  return typeof value === "string" ? value : "";
}

function validNumber(value: string, integer = false) {
  if (!value || !Number.isFinite(Number(value)) || Number(value) < 0) return "";
  if (integer && !Number.isInteger(Number(value))) return "";
  return value;
}

function makeSearchQuery(params: SearchParams) {
  const query = new URLSearchParams();
  const search = paramValue(params, "search").trim();
  const listingType = paramValue(params, "listing_type");
  const propertyType = paramValue(params, "property_type");
  const city = paramValue(params, "city").trim();
  const ordering = paramValue(params, "ordering");
  if (search) query.set("search", search);
  if (listingTypes.includes(listingType)) query.set("listing_type", listingType);
  if (propertyTypes.includes(propertyType)) query.set("property_type", propertyType);
  if (city) query.set("city", city);
  for (const key of ["min_price", "max_price", "min_bedrooms", "min_bathrooms"]) {
    const value = validNumber(paramValue(params, key), key.startsWith("min_bedrooms") || key.startsWith("min_bathrooms"));
    if (value) query.set(key, value);
  }
  if (["price", "-price", "-created_at", "created_at"].includes(ordering)) query.set("ordering", ordering);
  const page = validNumber(paramValue(params, "page"), true);
  if (page && Number(page) > 0) query.set("page", page);
  return query;
}

function priceLabel(property: PublicProperty, locale: "en" | "fr") {
  try {
    const price = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: property.currency,
      maximumFractionDigits: 0,
    }).format(Number(property.price));
    return `${price}${property.price_frequency ? ` / ${property.price_frequency.toLowerCase()}` : ""}`;
  } catch {
    return `${property.currency} ${Number(property.price).toLocaleString(locale)}`;
  }
}

function paginationHref(query: URLSearchParams, page: number) {
  const next = new URLSearchParams(query);
  next.set("page", String(page));
  return `/properties?${next.toString()}`;
}

export default async function PropertiesPage({ searchParams }: PageProps<"/properties">) {
  const params = await searchParams;
  const locale = await getRequestLocale();
  const text = messages[locale].search;
  const query = makeSearchQuery(params);
  let properties;
  try {
    properties = await getProperties(query);
  } catch (cause) {
    return (
      <>
        <Header />
        <main id="main-content" tabIndex={-1} className="content-page"><div className="content-container"><ContentError message={cause instanceof Error ? cause.message : "Property search is temporarily unavailable."} /></div></main>
        <Footer />
      </>
    );
  }
  const currentPage = Number(query.get("page") || "1");

  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="content-page property-search-page">
        <div className="content-container">
          <header className="content-hero content-hero-compact">
            <p className="content-eyebrow">{text.eyebrow}</p>
            <h1>{text.title}</h1>
            <p>{text.description}</p>
          </header>
          <form action={localizedHref("/properties", locale)} method="get" className="advanced-search-form">
            <label className="advanced-search-keyword"><span>{text.location}</span><div><MapPin size={17} /><input name="search" defaultValue={paramValue(params, "search")} placeholder={text.locationHint} /></div></label>
            <label><span>{text.listing}</span><select name="listing_type" defaultValue={query.get("listing_type") ?? ""}><option value="">{text.buyRent}</option><option value="FOR_SALE">{text.sale}</option><option value="TO_RENT">{text.rent}</option></select></label>
            <label><span>{text.type}</span><select name="property_type" defaultValue={query.get("property_type") ?? ""}><option value="">{text.anyType}</option><option value="HOUSE">{locale === "fr" ? "Maison" : "House"}</option><option value="APARTMENT">{locale === "fr" ? "Appartement" : "Apartment"}</option><option value="BUNGALOW">{locale === "fr" ? "Pavillon" : "Bungalow"}</option><option value="COMMERCIAL">{locale === "fr" ? "Commercial" : "Commercial"}</option><option value="LAND">{locale === "fr" ? "Terrain" : "Land"}</option><option value="OTHER">{locale === "fr" ? "Autre" : "Other"}</option></select></label>
            <label><span>{text.city}</span><input name="city" defaultValue={paramValue(params, "city")} placeholder={text.anyCity} /></label>
            <label><span>{text.minimum}</span><input type="number" name="min_price" min="0" step="1000" defaultValue={query.get("min_price") ?? ""} placeholder={text.noMinimum} /></label>
            <label><span>{text.maximum}</span><input type="number" name="max_price" min="0" step="1000" defaultValue={query.get("max_price") ?? ""} placeholder={text.noMaximum} /></label>
            <label><span>{text.bedrooms}</span><select name="min_bedrooms" defaultValue={query.get("min_bedrooms") ?? ""}><option value="">{text.any}</option>{[1, 2, 3, 4, 5].map((number) => <option value={number} key={number}>{number}{number === 5 ? "+" : ""}+</option>)}</select></label>
            <label><span>{text.bathrooms}</span><select name="min_bathrooms" defaultValue={query.get("min_bathrooms") ?? ""}><option value="">{text.any}</option>{[1, 2, 3, 4].map((number) => <option value={number} key={number}>{number}+</option>)}</select></label>
            <label><span>{text.sort}</span><select name="ordering" defaultValue={query.get("ordering") ?? "-created_at"}><option value="-created_at">{text.newest}</option><option value="price">{text.priceLow}</option><option value="-price">{text.priceHigh}</option></select></label>
            <button type="submit" className="account-primary-button"><Search size={16} /> {text.search}</button>
          </form>
          <section className="property-search-results" aria-live="polite">
            <div className="content-section-heading">
              <div><p className="content-eyebrow">{text.yourSearch}</p><h2>{properties.count} {properties.count === 1 ? text.oneFound : text.manyFound}</h2></div>
              {query.size > 0 && <Link href={localizedHref("/properties", locale)}>{text.clear}</Link>}
            </div>
            {properties.results.length ? (
              <div className="property-results-grid">
                {properties.results.map((property) => {
                  const image = property.image ?? property.images.find((item) => item.is_primary)?.image ?? property.images[0]?.image;
                  return (
                    <article className="property-result-card" key={property.id}>
                      <Link href={localizedHref(`/properties/${property.id}`, locale)} className="property-result-image" aria-label={`${locale === "fr" ? "Voir" : "View"} ${property.title}`}>
                        {image ? <Image src={image} alt="" width={800} height={600} unoptimized /> : <span>{locale === "fr" ? "Bien Domus" : "Domus property"}</span>}
                        <span className="listing-badge">{property.listing_type === "TO_RENT" ? text.forRent : text.forSale}</span>
                      </Link>
                      <div className="property-result-body">
                        <p className="property-location"><MapPin size={14} /> {[property.location, property.city].filter(Boolean).join(", ")}</p>
                        <h3><Link href={`/properties/${property.id}`}>{property.title}</Link></h3>
                        <strong className="property-result-price">{priceLabel(property, locale)}</strong>
                        <div className="property-result-facts"><span><BedDouble size={15} />{property.bedrooms} {text.beds}</span><span><Bath size={15} />{property.bathrooms} {text.baths}</span><span>{property.property_type.replaceAll("_", " ").toLowerCase()}</span></div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="content-empty"><Search size={25} /><h2>{text.noMatch}</h2><p>{text.broaden}</p><Link className="account-secondary-button" href={localizedHref("/properties", locale)}>{text.clearAll}</Link></div>
            )}
            {(properties.next || properties.previous) && (
              <nav className="content-pagination" aria-label={text.resultPages}>
                {properties.previous ? <Link href={localizedHref(paginationHref(query, currentPage - 1), locale)}><ArrowLeft size={15} /> {text.previous}</Link> : <span />}
                <span>{text.page} {currentPage}</span>
                {properties.next ? <Link href={localizedHref(paginationHref(query, currentPage + 1), locale)}>{text.next} <ArrowRight size={15} /></Link> : <span />}
              </nav>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
