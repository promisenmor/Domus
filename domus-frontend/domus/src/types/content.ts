import type { Paginated } from "@/types/account";

export type CmsPage = {
  title: string;
  slug: string;
  body: string;
  created_at: string;
  updated_at: string;
  meta_title: string;
  meta_description: string;
  canonical_url: string;
};

export type BlogPost = {
  title: string;
  slug: string;
  content: string;
  image: string | null;
  created_at: string;
  updated_at: string;
  meta_title: string;
  meta_description: string;
  canonical_url: string;
};

export type MenuItem = {
  id: number;
  slug: string;
  name: string;
  url: string;
  page_slug: string | null;
  order: number;
};

export type PublicProperty = {
  id: number;
  title: string;
  slug: string;
  description: string;
  short_description: string;
  price: string;
  location: string;
  address: string;
  city: string;
  region: string;
  postcode: string;
  property_type: string;
  listing_type: "FOR_SALE" | "TO_RENT";
  bedrooms: number;
  bathrooms: number;
  reception_rooms: number;
  parking: boolean;
  garden: boolean;
  balcony: boolean;
  furnished: boolean;
  currency: string;
  price_frequency: string;
  reference_number: string;
  featured: boolean;
  image: string | null;
  images: {
    id: number;
    image: string;
    caption: string;
    alt_text: string;
    is_primary: boolean;
    order: number;
  }[];
  meta_title: string;
  meta_description: string;
  canonical_url: string;
  created_at: string;
  published_at: string | null;
};

export type CmsPageList = Paginated<CmsPage>;
export type BlogPostList = Paginated<BlogPost>;
export type MenuList = Paginated<MenuItem>;
export type PublicPropertyList = Paginated<PublicProperty>;
