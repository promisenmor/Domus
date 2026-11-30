import type { Paginated } from "@/types/account";

export type TranslationFields = {
  language: "fr";
  title: string;
  slug: string;
  body: string;
  content: string;
  meta_title: string;
  meta_description: string;
  canonical_url: string;
};

export type StaffPage = {
  id: number;
  title: string;
  slug: string;
  body: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  meta_title: string;
  meta_description: string;
  canonical_url: string;
  translations: TranslationFields[];
};

export type StaffBlogPost = {
  id: number;
  title: string;
  slug: string;
  content: string;
  image: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
  meta_title: string;
  meta_description: string;
  canonical_url: string;
  translations: TranslationFields[];
};

export type StaffMenuItem = {
  id: number;
  slug: string;
  name: string;
  url: string;
  page: number | null;
  order: number;
  is_visible: boolean;
  translations: { language: "fr"; name: string; url: string }[];
};

export type StaffPageList = Paginated<StaffPage>;
export type StaffBlogPostList = Paginated<StaffBlogPost>;
export type StaffMenuList = Paginated<StaffMenuItem>;

export type StaffDashboard = {
  pages: number;
  published_pages: number;
  blog_posts: number;
  published_blog_posts: number;
  menu_items: number;
};
