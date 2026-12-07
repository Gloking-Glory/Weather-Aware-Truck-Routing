import "server-only";

import { LocationSuggestion } from "@/features/route_planning/types/location";

interface GeoapifyResult {
  place_id?: string;
  name?: string;
  formatted?: string;
  lat?: number;
  lon?: number;
}

interface GeoapifyResponse {
  results?: GeoapifyResult[];
}

export async function searchWithGeoapify(
  query: string
): Promise<LocationSuggestion[]> {
  const apiKey = process.env.GEOAPIFY_API_KEY;

  if (!apiKey) {
    throw new Error("Location search provider is not configured.");
  }

  const params = new URLSearchParams({
    text: query,
    apiKey,
    format: "json",
    limit: "5",
    lang: "en",
  });

  const response = await fetch(
    `https://api.geoapify.com/v1/geocode/autocomplete?${params.toString()}`,
    {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    }
  );

  if (!response.ok) {
    throw new Error("Location provider request failed.");
  }

  const data: unknown = await response.json();

  if (
    typeof data !== "object" ||
    data === null ||
    !("results" in data) ||
    !Array.isArray(data.results)
  ) {
    throw new Error("Invalid response from location provider.");
  }

  const results = data.results as GeoapifyResult[];

  return results.flatMap((result) => {
    const name = result.formatted ?? result.name;

    if (
      typeof name !== "string" ||
      typeof result.lat !== "number" ||
      typeof result.lon !== "number" ||
      !Number.isFinite(result.lat) ||
      !Number.isFinite(result.lon)
    ) {
      return [];
    }

    return [
      {
        id: result.place_id ?? `${result.lat},${result.lon}`,
        name,
        latitude: result.lat,
        longitude: result.lon,
      },
    ];
  });
}
