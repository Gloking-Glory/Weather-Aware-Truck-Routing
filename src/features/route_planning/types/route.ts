import type { LocationSelection } from "./location";

export type SamplingIntervalMiles = 10 | 25 | 50;

export interface RouteAnalysisRequest {
  origin: LocationSelection;
  destination: LocationSelection;
  departure_time: string;
  load_weight_lbs: number;
  sampling_interval_miles: SamplingIntervalMiles;
}
