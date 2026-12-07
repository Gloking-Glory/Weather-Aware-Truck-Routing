import type { LocationSelection } from "./location";
import type {
  RiskSummary,
  RouteCheckpoint,
  RouteRiskSegment,
} from "./weather";

export type SamplingIntervalMiles = 10 | 25 | 50;

export interface RouteAnalysisRequest {
  origin: LocationSelection;
  destination: LocationSelection;
  departure_time: string;
  load_weight_lbs: number;
  sampling_interval_miles: SamplingIntervalMiles;
}

/**
 * GeoJSON LineString coordinates.
 * GeoJSON uses [longitude, latitude] ordering.
 */
export type GeoJSONPosition = [longitude: number, latitude: number];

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
  risk_summary: RiskSummary;
  risk_segments: RouteRiskSegment[];
  checkpoints: RouteCheckpoint[];
}

export interface RouteAnalysisResponse {
  recommended_route_id: string;
  routes: RouteAlternative[];
}
