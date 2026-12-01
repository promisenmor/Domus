import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Bath, BedDouble, Check, MapPin } from "lucide-react";
import { notFound } from "next/navigation";
import { ContentError } from "@/components/content/ContentError";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PropertyEnquiryForm } from "@/components/properties/PropertyEnquiryForm";
import { ContentNotFoundError, getProperty } from "@/lib/api/content";
import type { PublicProperty } from "@/types/content";
import { getRequestLocale } from "@/lib/server-locale";
import { localizedHref, messages } from "@/lib/i18n";

async function loadProperty(id: string): Promise<PublicProperty> {
  if (!/^\d+$/.test(id)) throw new ContentNotFoundError();
  return getProperty(id);
}

function propertyPrice(property: PublicProperty, locale: "en" | "fr") {
  try {
    const price = new Intl.NumberFormat(locale, { style: "currency", currency: property.currency, maximumFractionDigits: 0 }).format(Number(property.price));
    return `${price}${property.price_frequency ? ` / ${property.price_frequency.toLowerCase()}` : ""}`;
  } catch {
    return `${property.currency} ${Number(property.price).toLocaleString(locale)}`;
  }
}

export async function generateMetadata({ params }: PageProps<"/properties/[id]">): Promise<Metadata> {
  const { id } = await params;
  const locale = await getRequestLocale();
  if (!/^\d+$/.test(id)) notFound();
  let property: PublicProperty;
  try {
    property = await getProperty(id);
  } catch (cause) {
    if (cause instanceof ContentNotFoundError) notFound();
    return { title: "Properties | Domus", description: "Explore properties for sale and rent with Domus." };
  }
  return {
    title: property.meta_title || `${property.title} | ${locale === "fr" ? "Biens" : "Properties"} | Domus`,
    description: property.meta_description || property.short_description || undefined,
    alternates: property.canonical_url ? { canonical: property.canonical_url } : undefined,
    openGraph: {
      title: property.meta_title || property.title,
      description: property.meta_description || property.short_description || undefined,
      images: property.image ? [property.image] : undefined,
    },
  };
}

export default async function PropertyDetailPage({ params }: PageProps<"/properties/[id]">) {
  const { id } = await params;
  const locale = await getRequestLocale();
  const text = messages[locale].detail;
  let property: PublicProperty;
  try {
    property = await loadProperty(id);
  } catch (cause) {
    if (cause instanceof ContentNotFoundError) notFound();
    return (
      <>
        <Header />
        <main id="main-content" tabIndex={-1} className="content-page"><div className="content-container"><ContentError message={cause instanceof Error ? cause.message : "This property is temporarily unavailable."} /></div></main>
        <Footer />
      </>
    );
  }
  const gallery = property.images.length
    ? property.images.map((item) => item.image)
    : property.image ? [property.image] : [];

  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="content-page property-detail-page">
        <div className="content-container">
          <Link href={localizedHref("/properties", locale)} className="content-back-link"><ArrowLeft size={16} /> {text.back}</Link>
          <div className="property-detail-heading">
            <div><p className="content-eyebrow">{property.listing_type === "TO_RENT" ? text.rent : text.sale}</p><h1>{property.title}</h1><p><MapPin size={16} /> {[property.location, property.city, property.region].filter(Boolean).join(", ")}</p></div>
            <strong>{propertyPrice(property, locale)}</strong>
          </div>
          {gallery.length ? (
            <div className={`property-gallery${gallery.length === 1 ? " property-gallery-single" : ""}`}>
              {gallery.slice(0, 5).map((src, index) => <div className="property-gallery-image" key={`${src}-${index}`}><Image src={src} alt={`${property.title} — photo ${index + 1}`} width={1100} height={760} priority={index === 0} unoptimized /></div>)}
            </div>
          ) : <div className="property-gallery-empty">{text.images}</div>}
          <div className="property-detail-layout">
            <article className="property-detail-copy">
              <div className="property-detail-facts">
                <span><BedDouble size={19} /><strong>{property.bedrooms}</strong> {text.bedrooms}</span>
                <span><Bath size={19} /><strong>{property.bathrooms}</strong> {text.bathrooms}</span>
                <span><strong>{property.reception_rooms}</strong> {text.reception}</span>
              </div>
              <h2>{text.about}</h2>
              {property.short_description && <p className="property-detail-summary">{property.short_description}</p>}
              <p className="property-long-description">{property.description}</p>
              <h2>{text.features}</h2>
              <ul className="property-feature-list">
                {[
                  property.parking && text.parking,
                  property.garden && text.garden,
                  property.balcony && text.balcony,
                  property.furnished && text.furnished,
                ].filter((feature) => feature !== false).map((feature) => <li key={feature}><Check size={16} />{feature}</li>)}
                {!property.parking && !property.garden && !property.balcony && !property.furnished && <li>{text.contact}</li>}
              </ul>
              {property.reference_number && <p className="property-reference">{text.reference} {property.reference_number}</p>}
            </article>
            <aside><PropertyEnquiryForm propertyId={property.id} propertyTitle={property.title} locale={locale} /></aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
