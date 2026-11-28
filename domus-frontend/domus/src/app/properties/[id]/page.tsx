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

async function loadProperty(id: string): Promise<PublicProperty> {
  if (!/^\d+$/.test(id)) throw new ContentNotFoundError();
  return getProperty(id);
}

function propertyPrice(property: PublicProperty) {
  try {
    const price = new Intl.NumberFormat("en", { style: "currency", currency: property.currency, maximumFractionDigits: 0 }).format(Number(property.price));
    return `${price}${property.price_frequency ? ` / ${property.price_frequency.toLowerCase()}` : ""}`;
  } catch {
    return `${property.currency} ${Number(property.price).toLocaleString("en")}`;
  }
}

export async function generateMetadata({ params }: PageProps<"/properties/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  let property: PublicProperty;
  try {
    property = await getProperty(id);
  } catch (cause) {
    if (cause instanceof ContentNotFoundError) notFound();
    return { title: "Properties | Domus", description: "Explore properties for sale and rent with Domus." };
  }
  return {
    title: property.meta_title || `${property.title} | Domus`,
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
  let property: PublicProperty;
  try {
    property = await loadProperty(id);
  } catch (cause) {
    if (cause instanceof ContentNotFoundError) notFound();
    return (
      <>
        <Header />
        <main className="content-page"><div className="content-container"><ContentError message={cause instanceof Error ? cause.message : "This property is temporarily unavailable."} /></div></main>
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
      <main className="content-page property-detail-page">
        <div className="content-container">
          <Link href="/properties" className="content-back-link"><ArrowLeft size={16} /> Back to properties</Link>
          <div className="property-detail-heading">
            <div><p className="content-eyebrow">{property.listing_type === "TO_RENT" ? "FOR RENT" : "FOR SALE"}</p><h1>{property.title}</h1><p><MapPin size={16} /> {[property.location, property.city, property.region].filter(Boolean).join(", ")}</p></div>
            <strong>{propertyPrice(property)}</strong>
          </div>
          {gallery.length ? (
            <div className={`property-gallery${gallery.length === 1 ? " property-gallery-single" : ""}`}>
              {gallery.slice(0, 5).map((src, index) => <div className="property-gallery-image" key={`${src}-${index}`}><Image src={src} alt={`${property.title} — photo ${index + 1}`} width={1100} height={760} priority={index === 0} unoptimized /></div>)}
            </div>
          ) : <div className="property-gallery-empty">Images for this property will be added shortly.</div>}
          <div className="property-detail-layout">
            <article className="property-detail-copy">
              <div className="property-detail-facts">
                <span><BedDouble size={19} /><strong>{property.bedrooms}</strong> bedrooms</span>
                <span><Bath size={19} /><strong>{property.bathrooms}</strong> bathrooms</span>
                <span><strong>{property.reception_rooms}</strong> reception rooms</span>
              </div>
              <h2>About this property</h2>
              {property.short_description && <p className="property-detail-summary">{property.short_description}</p>}
              <p className="property-long-description">{property.description}</p>
              <h2>Property features</h2>
              <ul className="property-feature-list">
                {[
                  property.parking && "Parking",
                  property.garden && "Garden",
                  property.balcony && "Balcony",
                  property.furnished && "Furnished",
                ].filter((feature): feature is string => Boolean(feature)).map((feature) => <li key={feature}><Check size={16} />{feature}</li>)}
                {!property.parking && !property.garden && !property.balcony && !property.furnished && <li>Contact us for more details.</li>}
              </ul>
              {property.reference_number && <p className="property-reference">Reference: {property.reference_number}</p>}
            </article>
            <aside><PropertyEnquiryForm propertyId={property.id} propertyTitle={property.title} /></aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
