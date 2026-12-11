import type { RouteAnalysisRequest, RouteAnalysisResponse, } from "@/features/route_planning/types/route";

import type { RouteService } from "./route_service";

const ROUTE_ANALYSIS_PATH = "/api/v1/routes/analyze/";

type ResponseRecord = Record<string, unknown>;

const ANALYSIS_STATUSES = [
  "RECOMMENDED",
  "NO_SAFE_ROUTE",
  "INSUFFICIENT_DATA",
] as const;

const PROVIDER_STATUSES = [
  "AVAILABLE",
  "REQUEST_FAILED",
  "RESPONSE_FAILED",
  "INVALID_DATA",
] as const;

const RISK_LEVELS = [
  "LOW",
  "MODERATE",
  "HIGH",
  "SEVERE",
  "NO_TRAVEL",
] as const;

const ASSESSMENT_STATUSES = [
  "COMPLETE",
  "PARTIAL",
  "UNAVAILABLE",
] as const;

function isRecord(value: unknown): value is ResponseRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isInteger(value: unknown): value is number {
  return isNumber(value) && Number.isInteger(value);
}

function isNullableNumber(value: unknown): boolean {
  return value === null || isNumber(value);
}

function isNullableString(value: unknown): boolean {
  return value === null || isString(value);
}

function isOneOf<const T extends readonly string[]>(
  value: unknown,
  allowedValues: T
): value is T[number] {
  return (
    typeof value === "string" &&
    (allowedValues as readonly string[]).includes(value)
  );
}

function isRiskLevel(value: unknown): boolean {
  return value === null || isOneOf(value, RISK_LEVELS);
}

function isAssessmentStatus(value: unknown): boolean {
  return isOneOf(value, ASSESSMENT_STATUSES);
}

function isGeometry(value: unknown): boolean {
  if (!isRecord(value) || value.type !== "LineString") {
    return false;
  }

  if (!Array.isArray(value.coordinates) || value.coordinates.length < 2) {
    return false;
  }

  return value.coordinates.every(
    (position: unknown) =>
      Array.isArray(position) &&
      position.length === 2 &&
      isNumber(position[0]) &&
      isNumber(position[1])
  );
}

function isWeather(value: unknown): boolean {
  if (value === null) {
    return true;
  }

  if (!isRecord(value)) {
    return false;
  }

  return (
    isString(value.sample_time) &&
    isNullableNumber(value.temperature_f) &&
    isNullableNumber(value.wind_speed_mph) &&
    isNullableNumber(value.rain_inches) &&
    isNullableNumber(value.showers_inches) &&
    isNullableNumber(value.rainfall_inches) &&
    isNullableNumber(value.snowfall_inches) &&
    isNullableNumber(value.precipitation_probability_percent) &&
    isNullableNumber(value.visibility_meters) &&
    isNullableNumber(value.weather_code)
  );
}

function isWeatherRisk(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRiskLevel(value.wind_risk) &&
    isRiskLevel(value.rain_risk) &&
    isRiskLevel(value.snow_risk) &&
    isRiskLevel(value.overall_risk) &&
    isAssessmentStatus(value.assessment_status)
  );
}

function isCheckpointForecast(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isInteger(value.forecast_hour) &&
    isString(value.estimated_time) &&
    isString(value.sample_time) &&
    isWeather(value.weather) &&
    isWeatherRisk(value.risk)
  );
}

function isCheckpoint(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isInteger(value.checkpoint_index) &&
    isNumber(value.distance_miles) &&
    isNumber(value.latitude) &&
    isNumber(value.longitude) &&
    isString(value.estimated_arrival_time) &&
    isAssessmentStatus(value.forecast_status) &&
    isInteger(value.available_forecast_hours) &&
    Array.isArray(value.missing_forecast_hours) &&
    value.missing_forecast_hours.every(isInteger) &&
    isNullableString(value.weather_sample_time) &&
    isRiskLevel(value.risk_level) &&
    isAssessmentStatus(value.risk_assessment_status) &&
    isWeather(value.weather) &&
    Array.isArray(value.forecasts) &&
    value.forecasts.every(isCheckpointForecast)
  );
}

function isRiskSegmentForecast(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isInteger(value.forecast_hour) &&
    isString(value.estimated_time) &&
    isString(value.sample_time) &&
    isRiskLevel(value.risk_level) &&
    isAssessmentStatus(value.assessment_status)
  );
}

function isRiskSegment(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isString(value.id) &&
    isInteger(value.start_checkpoint_index) &&
    isInteger(value.end_checkpoint_index) &&
    isNumber(value.start_distance_miles) &&
    isNumber(value.end_distance_miles) &&
    isNumber(value.distance_miles) &&
    isGeometry(value.geometry) &&
    isRiskLevel(value.risk_level) &&
    isAssessmentStatus(value.assessment_status) &&
    Array.isArray(value.forecasts) &&
    value.forecasts.every(isRiskSegmentForecast)
  );
}

function isRiskSummary(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNumber(value.low_miles) &&
    isNumber(value.moderate_miles) &&
    isNumber(value.high_miles) &&
    isNumber(value.severe_miles) &&
    isNumber(value.no_travel_miles) &&
    isNumber(value.partially_assessed_miles) &&
    isNumber(value.unavailable_miles) &&
    isNullableNumber(value.average_risk_score) &&
    isAssessmentStatus(value.assessment_status)
  );
}

function isRouteAlternative(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isString(value.id) &&
    isString(value.name) &&
    isNumber(value.distance_miles) &&
    isNumber(value.duration_minutes) &&
    isGeometry(value.geometry) &&
    isRiskSummary(value.risk_summary_miles) &&
    Array.isArray(value.risk_segments) &&
    value.risk_segments.every(isRiskSegment) &&
    Array.isArray(value.checkpoints) &&
    value.checkpoints.every(isCheckpoint)
  );
}

function isRouteAnalysisResponse(
  data: unknown
): data is RouteAnalysisResponse {
  if (!isRecord(data)) {
    return false;
  }

  if (
    !isOneOf(data.analysis_status, ANALYSIS_STATUSES) ||
    !isOneOf(data.weather_provider_status, PROVIDER_STATUSES) ||
    !Array.isArray(data.routes) ||
    !data.routes.every(isRouteAlternative)
  ) {
    return false;
  }

  if (data.analysis_status !== "RECOMMENDED") {
    return data.recommended_route_id === null;
  }

  return (
    isString(data.recommended_route_id) &&
    data.recommended_route_id.length > 0 &&
    data.routes.some(
      (route) =>
        isRecord(route) &&
        route.id === data.recommended_route_id
    )
  );
}

function getErrorMessage(data: unknown): string {
  if (!isRecord(data)) {
    return "Route analysis request failed. Please try again.";
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  const messages: string[] = [];

  function collectMessages(value: unknown): void {
    if (typeof value === "string") {
      messages.push(value);
      return;
    }

    if (Array.isArray(value)) {
      value.forEach(collectMessages);
      return;
    }

    if (isRecord(value)) {
      Object.values(value).forEach(collectMessages);
    }
  }

  collectMessages(data);

  return messages.length > 0
    ? messages.join(" ")
    : "Route analysis request failed. Please try again.";
}

export class HttpRouteService implements RouteService {
  constructor(private readonly baseUrl: string) {}

  async analyzeRoute(
    request: RouteAnalysisRequest,
    signal?: AbortSignal
  ): Promise<RouteAnalysisResponse> {
    const normalizedBaseUrl = this.baseUrl.replace(/\/+$/, "");

    if (!normalizedBaseUrl) {
      throw new Error(
        "Route analysis API base URL is not configured."
      );
    }

    let response: Response;

    try {
      response = await fetch(
        `${normalizedBaseUrl}${ROUTE_ANALYSIS_PATH}`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(request),
          signal,
        }
      );
    } catch (error) {
      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        throw error;
      }

      throw new Error(
        "Unable to connect to the route analysis service. Please try again."
      );
    }

    let responseData: unknown;

    try {
      responseData = await response.json();
    } catch {
      throw new Error(
        "The route analysis service returned an invalid response."
      );
    }

    if (!response.ok) {
      throw new Error(getErrorMessage(responseData));
    }

    if (!isRouteAnalysisResponse(responseData)) {
      throw new Error(
        "The route analysis service returned an invalid response."
      );
    }

    return responseData;
  }
}
