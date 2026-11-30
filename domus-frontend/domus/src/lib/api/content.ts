import "server-only";
import { fetchBackend } from "@/lib/api/backend";
import type {
  BlogPost,
  BlogPostList,
  CmsPage,
  CmsPageList,
  PublicProperty,
  PublicPropertyList,
} from "@/types/content";
import type { Locale } from "@/lib/i18n";

async function readContent<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetchBackend(path);
  } catch (cause) {
    throw new Error("The content service is unavailable. Please try again later.", { cause });
  }
  if (!response.ok) {
    if (response.status === 404) throw new ContentNotFoundError();
    throw new Error(`The content service returned an error (${response.status}).`);
  }
  return response.json() as Promise<T>;
}

export class ContentNotFoundError extends Error {
  constructor() {
    super("Content was not found.");
    this.name = "ContentNotFoundError";
  }
}

function languageQuery(language: Locale) {
  return language === "fr" ? "&language=fr" : "";
}

export function getCmsPages(page = 1, language: Locale = "en") {
  return readContent<CmsPageList>(`/api/pages/?page=${page}${languageQuery(language)}`);
}

export function getCmsPage(slug: string, language: Locale = "en") {
  return readContent<CmsPage>(`/api/pages/${encodeURIComponent(slug)}/${language === "fr" ? "?language=fr" : ""}`);
}

export function getBlogPosts(page = 1, language: Locale = "en") {
  return readContent<BlogPostList>(`/api/blog-posts/?page=${page}${languageQuery(language)}`);
}

export function getBlogPost(slug: string, language: Locale = "en") {
  return readContent<BlogPost>(`/api/blog-posts/${encodeURIComponent(slug)}/${language === "fr" ? "?language=fr" : ""}`);
}

export function getProperties(query: URLSearchParams) {
  return readContent<PublicPropertyList>(`/api/properties/?${query.toString()}`);
}

export function getProperty(id: string) {
  return readContent<PublicProperty>(`/api/properties/${encodeURIComponent(id)}/`);
}
