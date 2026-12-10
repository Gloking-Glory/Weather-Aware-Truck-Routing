import type { LocationSelection } from "./location";
import type {
  RiskSummary,
  RouteCheckpoint,
  RouteRiskSegment,
} from "./weather";

export type SamplingIntervalMiles = 10 | 25 | 50;

export type AnalysisStatus =
  | "RECOMMENDED"
  | "NO_SAFE_ROUTE"
  | "INSUFFICIENT_DATA";

export type WeatherProviderStatus =
  | "AVAILABLE"
  | "REQUEST_FAILED"
  | "RESPONSE_FAILED"
  | "INVALID_DATA";

export interface RouteAnalysisRequest {
  origin: LocationSelection;
  destination: LocationSelection;
  departure_time: string;
  load_weight_lbs: number;
  sampling_interval_miles: SamplingIntervalMiles;
}

export type GeoJSONPosition = [
  longitude: number,
  latitude: number
];

export interface RouteGeometry {
  type: "LineString";
  coordinates: GeoJSONPosition[];
}

export interface RouteAlternative {
  id: string;
  name: string;
  distance_miles: number;
  duration_minutes: number;
  geometry: RouteGeometry;
  risk_summary_miles: RiskSummary;
  risk_segments: RouteRiskSegment[];
  checkpoints: RouteCheckpoint[];
}

export interface RouteAnalysisResponse {
  analysis_status: AnalysisStatus;
  recommended_route_id: string | null;
  weather_provider_status: WeatherProviderStatus;
  routes: RouteAlternative[];
}
