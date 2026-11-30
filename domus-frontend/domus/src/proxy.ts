import { NextRequest, NextResponse } from "next/server";

const localizedRoots = ["/properties", "/pages", "/blog"];

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/^\/fr(?=\/|$)/, "") || "/";
  if (path !== "/" && !localizedRoots.some((root) => path === root || path.startsWith(`${root}/`))) {
    return NextResponse.redirect(new URL(path, request.url));
  }

  const url = request.nextUrl.clone();
  url.pathname = path;
  const headers = new Headers(request.headers);
  headers.set("x-domus-locale", "fr");
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  matcher: ["/fr/:path*"],
};
