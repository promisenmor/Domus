import { NextRequest, NextResponse } from "next/server";
import { fetchBackend } from "@/lib/api/backend";

type RouteContext = { params: Promise<{ path: string[] }> };

function resolveContentPath(path: string[]) {
  if (path.length === 1 && ["pages", "blog-posts", "menus", "properties"].includes(path[0])) {
    return `/api/${path[0]}/`;
  }
  if (path.length === 2 && ["pages", "blog-posts", "properties"].includes(path[0]) && path[1]) {
    if (path[0] === "properties" && !/^\d+$/.test(path[1])) return null;
    return `/api/${path[0]}/${encodeURIComponent(path[1])}/`;
  }
  return null;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  const endpoint = resolveContentPath(path);
  if (!endpoint) return NextResponse.json({ detail: "Not found." }, { status: 404 });

  try {
    const response = await fetchBackend(`${endpoint}${request.nextUrl.search}`);
    return new NextResponse(response.body, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("Content-Type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { detail: "The content service is unavailable. Please try again later." },
      { status: 502 },
    );
  }
}
