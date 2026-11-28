import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Bath, BedDouble, MapPin, Search } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ContentError } from "@/components/content/ContentError";
import { getProperties } from "@/lib/api/content";
import type { PublicProperty } from "@/types/content";

export const metadata: Metadata = {
  title: "Properties for sale and rent | Domus",
  description: "Search and filter homes for sale and rent with Domus.",
};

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

function priceLabel(property: PublicProperty) {
  try {
    const price = new Intl.NumberFormat("en", {
      style: "currency",
      currency: property.currency,
      maximumFractionDigits: 0,
    }).format(Number(property.price));
    return `${price}${property.price_frequency ? ` / ${property.price_frequency.toLowerCase()}` : ""}`;
  } catch {
    return `${property.currency} ${Number(property.price).toLocaleString("en")}`;
  }
}

function paginationHref(query: URLSearchParams, page: number) {
  const next = new URLSearchParams(query);
  next.set("page", String(page));
  return `/properties?${next.toString()}`;
}

export default async function PropertiesPage({ searchParams }: PageProps<"/properties">) {
  const params = await searchParams;
  const query = makeSearchQuery(params);
  let properties;
  try {
    properties = await getProperties(query);
  } catch (cause) {
    return (
      <>
        <Header />
        <main className="content-page"><div className="content-container"><ContentError message={cause instanceof Error ? cause.message : "Property search is temporarily unavailable."} /></div></main>
        <Footer />
      </>
    );
  }
  const currentPage = Number(query.get("page") || "1");

  return (
    <>
      <Header />
      <main className="content-page property-search-page">
        <div className="content-container">
          <header className="content-hero content-hero-compact">
            <p className="content-eyebrow">FIND YOUR PLACE</p>
            <h1>Properties, thoughtfully found.</h1>
            <p>Explore a considered collection of homes for sale and rent.</p>
          </header>
          <form action="/properties" method="get" className="advanced-search-form">
            <label className="advanced-search-keyword"><span>Location or keywords</span><div><MapPin size={17} /><input name="search" defaultValue={paramValue(params, "search")} placeholder="City, neighbourhood or keyword" /></div></label>
            <label><span>Listing type</span><select name="listing_type" defaultValue={query.get("listing_type") ?? ""}><option value="">Buy or rent</option><option value="FOR_SALE">For sale</option><option value="TO_RENT">To rent</option></select></label>
            <label><span>Property type</span><select name="property_type" defaultValue={query.get("property_type") ?? ""}><option value="">Any type</option><option value="HOUSE">House</option><option value="APARTMENT">Apartment</option><option value="BUNGALOW">Bungalow</option><option value="COMMERCIAL">Commercial</option><option value="LAND">Land</option><option value="OTHER">Other</option></select></label>
            <label><span>City</span><input name="city" defaultValue={paramValue(params, "city")} placeholder="Any city" /></label>
            <label><span>Minimum price</span><input type="number" name="min_price" min="0" step="1000" defaultValue={query.get("min_price") ?? ""} placeholder="No minimum" /></label>
            <label><span>Maximum price</span><input type="number" name="max_price" min="0" step="1000" defaultValue={query.get("max_price") ?? ""} placeholder="No maximum" /></label>
            <label><span>Bedrooms</span><select name="min_bedrooms" defaultValue={query.get("min_bedrooms") ?? ""}><option value="">Any</option>{[1, 2, 3, 4, 5].map((number) => <option value={number} key={number}>{number}{number === 5 ? "+" : ""}+</option>)}</select></label>
            <label><span>Bathrooms</span><select name="min_bathrooms" defaultValue={query.get("min_bathrooms") ?? ""}><option value="">Any</option>{[1, 2, 3, 4].map((number) => <option value={number} key={number}>{number}+</option>)}</select></label>
            <label><span>Sort by</span><select name="ordering" defaultValue={query.get("ordering") ?? "-created_at"}><option value="-created_at">Newest</option><option value="price">Price: low to high</option><option value="-price">Price: high to low</option></select></label>
            <button type="submit" className="account-primary-button"><Search size={16} /> Search properties</button>
          </form>
          <section className="property-search-results" aria-live="polite">
            <div className="content-section-heading">
              <div><p className="content-eyebrow">YOUR SEARCH</p><h2>{properties.count} {properties.count === 1 ? "property" : "properties"} found</h2></div>
              {query.size > 0 && <Link href="/properties">Clear filters</Link>}
            </div>
            {properties.results.length ? (
              <div className="property-results-grid">
                {properties.results.map((property) => {
                  const image = property.image ?? property.images.find((item) => item.is_primary)?.image ?? property.images[0]?.image;
                  return (
                    <article className="property-result-card" key={property.id}>
                      <Link href={`/properties/${property.id}`} className="property-result-image" aria-label={`View ${property.title}`}>
                        {image ? <Image src={image} alt="" width={800} height={600} unoptimized /> : <span>Domus property</span>}
                        <span className="listing-badge">{property.listing_type === "TO_RENT" ? "For rent" : "For sale"}</span>
                      </Link>
                      <div className="property-result-body">
                        <p className="property-location"><MapPin size={14} /> {[property.location, property.city].filter(Boolean).join(", ")}</p>
                        <h3><Link href={`/properties/${property.id}`}>{property.title}</Link></h3>
                        <strong className="property-result-price">{priceLabel(property)}</strong>
                        <div className="property-result-facts"><span><BedDouble size={15} />{property.bedrooms} beds</span><span><Bath size={15} />{property.bathrooms} baths</span><span>{property.property_type.replaceAll("_", " ").toLowerCase()}</span></div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="content-empty"><Search size={25} /><h2>No properties match your search</h2><p>Try broadening your location or changing some of the filters.</p><Link className="account-secondary-button" href="/properties">Clear all filters</Link></div>
            )}
            {(properties.next || properties.previous) && (
              <nav className="content-pagination" aria-label="Property result pages">
                {properties.previous ? <Link href={paginationHref(query, currentPage - 1)}><ArrowLeft size={15} /> Previous</Link> : <span />}
                <span>Page {currentPage}</span>
                {properties.next ? <Link href={paginationHref(query, currentPage + 1)}>Next <ArrowRight size={15} /></Link> : <span />}
              </nav>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
