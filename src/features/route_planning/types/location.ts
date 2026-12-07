export interface LocationSelection {
  name: string;
  latitude: number;
  longitude: number;
}

export interface LocationSuggestion extends LocationSelection {
  id: string;
}

export interface LocationSearchResponse {
  locations: LocationSuggestion[];
}
