export type RiskLevel =
  | "LOW"
  | "MODERATE"
  | "HIGH"
  | "SEVERE"
  | "NO_TRAVEL";

export type AssessmentStatus =
  | "COMPLETE"
  | "PARTIAL"
  | "UNAVAILABLE";

export type ForecastStatus = AssessmentStatus;

export interface WeatherConditions {
  sample_time: string;
  temperature_f: number | null;
  wind_speed_mph: number | null;
  rain_inches: number | null;
  showers_inches: number | null;
  rainfall_inches: number | null;
  snowfall_inches: number | null;
  precipitation_probability_percent: number | null;
  visibility_meters: number | null;
  weather_code: number | null;
}

export interface WeatherRiskAssessment {
  wind_risk: RiskLevel | null;
  rain_risk: RiskLevel | null;
  snow_risk: RiskLevel | null;
  overall_risk: RiskLevel | null;
  assessment_status: AssessmentStatus;
}

export interface CheckpointForecast {
  forecast_hour: number;
  estimated_time: string;
  sample_time: string;
  weather: WeatherConditions | null;
  risk: WeatherRiskAssessment;
}

export interface RouteCheckpoint {
  checkpoint_index: number;
  distance_miles: number;
  latitude: number;
  longitude: number;
  estimated_arrival_time: string;
  forecast_status: ForecastStatus;
  available_forecast_hours: number;
  missing_forecast_hours: number[];
  weather_sample_time: string | null;
  risk_level: RiskLevel | null;
  risk_assessment_status: AssessmentStatus;
  weather: WeatherConditions | null;
  forecasts: CheckpointForecast[];
}

export interface RiskSegmentForecast {
  forecast_hour: number;
  estimated_time: string;
  sample_time: string;
  risk_level: RiskLevel | null;
  assessment_status: AssessmentStatus;
}

export interface RouteRiskSegment {
  id: string;
  start_checkpoint_index: number;
  end_checkpoint_index: number;
  start_distance_miles: number;
  end_distance_miles: number;
  distance_miles: number;
  geometry: {
    type: "LineString";
    coordinates: [longitude: number, latitude: number][];
  };
  risk_level: RiskLevel | null;
  assessment_status: AssessmentStatus;
  forecasts: RiskSegmentForecast[];
}

export interface RiskSummary {
  low_miles: number;
  moderate_miles: number;
  high_miles: number;
  severe_miles: number;
  no_travel_miles: number;
  partially_assessed_miles: number;
  unavailable_miles: number;
  average_risk_score: number | null;
  assessment_status: AssessmentStatus;
}
