import { NextRequest, NextResponse } from "next/server";
import { hasSameOrigin } from "@/lib/api/auth-cookies";
import { fetchBackend } from "@/lib/api/backend";

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ detail: "Invalid request origin." }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ detail: "Expected a JSON request." }, { status: 415 });
  }

  try {
    const body = await request.text();
    const response = await fetchBackend("/api/enquiries/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    return new NextResponse(response.body, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("Content-Type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { detail: "The property service is unavailable. Please try again later." },
      { status: 502 },
    );
  }
}
