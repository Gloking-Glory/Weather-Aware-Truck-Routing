import type {
  LocationSearchResponse,
  LocationSuggestion,
} from "@/features/route_planning/types/location";

function isLocationSuggestion(
  value: unknown
): value is LocationSuggestion {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "latitude" in value &&
    typeof value.latitude === "number" &&
    "longitude" in value &&
    typeof value.longitude === "number"
  );
}

export async function searchLocations(
  query: string,
  signal?: AbortSignal
): Promise<LocationSuggestion[]> {
  const params = new URLSearchParams({ q: query });

  const response = await fetch(
    `/api/locations/search?${params.toString()}`,
    {
      signal,
      headers: {
        Accept: "application/json",
      },
    }
  );

  const data: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof data.error === "string"
        ? data.error
        : "Unable to search locations.";

    throw new Error(message);
  }

  if (
    typeof data !== "object" ||
    data === null ||
    !("locations" in data) ||
    !Array.isArray(data.locations)
  ) {
    throw new Error("Invalid location search response.");
  }

  const result: LocationSearchResponse = {
    locations: data.locations.filter(isLocationSuggestion),
  };

  return result.locations;
}
