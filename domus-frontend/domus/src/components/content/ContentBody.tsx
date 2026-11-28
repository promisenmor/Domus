import { sanitizeContentHtml } from "@/lib/api/content-html";

export function ContentBody({ html, className = "" }: { html: string; className?: string }) {
  const cleanHtml = sanitizeContentHtml(html);
  return <div className={`content-body ${className}`} dangerouslySetInnerHTML={{ __html: cleanHtml }} />;
}
