import "server-only";
import sanitizeHtml from "sanitize-html";

const allowedTags = [
  "a", "blockquote", "br", "caption", "code", "dd", "div", "dl", "dt", "em",
  "figcaption", "figure", "h2", "h3", "h4", "hr", "img", "li", "ol", "p",
  "pre", "s", "strong", "sub", "sup", "table", "tbody", "td", "th", "thead",
  "tr", "u", "ul",
];

export function sanitizeContentHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags,
    allowedAttributes: {
      a: ["href", "name", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
  });
}
