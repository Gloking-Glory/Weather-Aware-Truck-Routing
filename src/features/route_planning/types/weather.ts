export type RiskLevel =
  | "LOW"
  | "MODERATE"
  | "HIGH"
  | "SEVERE"
  | "NO_TRAVEL";

export interface RiskSummary {
  low: number;
  moderate: number;
  high: number;
  severe: number;
  no_travel: number;
}

export interface WeatherConditions {
  temperature_f: number;
  wind_speed_mph: number;
  precipitation_probability: number;
  visibility_miles: number;
  description: string;
}

export interface RouteRiskSegment {
  id: string;
  coordinates: [longitude: number, latitude: number][];
  risk_level: RiskLevel;
}

export interface CheckpointForecast {
  forecast_hour: number;
  estimated_time: string;
  weather: WeatherConditions;
  risk_level: RiskLevel;
}

export interface RouteCheckpoint {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  eta: string;
  risk_level: RiskLevel;
  weather: WeatherConditions;
  forecasts: CheckpointForecast[];
}
