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

export function getCmsPages(page = 1) {
  return readContent<CmsPageList>(`/api/pages/?page=${page}`);
}

export function getCmsPage(slug: string) {
  return readContent<CmsPage>(`/api/pages/${encodeURIComponent(slug)}/`);
}

export function getBlogPosts(page = 1) {
  return readContent<BlogPostList>(`/api/blog-posts/?page=${page}`);
}

export function getBlogPost(slug: string) {
  return readContent<BlogPost>(`/api/blog-posts/${encodeURIComponent(slug)}/`);
}

export function getProperties(query: URLSearchParams) {
  return readContent<PublicPropertyList>(`/api/properties/?${query.toString()}`);
}

export function getProperty(id: string) {
  return readContent<PublicProperty>(`/api/properties/${encodeURIComponent(id)}/`);
}
