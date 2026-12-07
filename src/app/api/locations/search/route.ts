import { NextRequest, NextResponse } from "next/server";
import { searchWithGeoapify } from "@/server/location_search/geoapify_provider";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();

  if (!query || query.length < 3) {
    return NextResponse.json(
      { error: "Enter at least 3 characters to search." },
      { status: 400 }
    );
  }

  if (query.length > 120) {
    return NextResponse.json(
      { error: "Search query is too long." },
      { status: 400 }
    );
  }

  try {
    const locations = await searchWithGeoapify(query);

    return NextResponse.json({ locations });
  } catch {
    return NextResponse.json(
      { error: "Location search is temporarily unavailable." },
      { status: 502 }
    );
  }
}
