import type { RouteAnalysisRequest, RouteAnalysisResponse, } from "@/features/route_planning/types/route";

import type { RouteService } from "./route_service";

const ROUTE_ANALYSIS_PATH = "/api/v1/routes/analyze/";

function getErrorMessage(data: unknown): string {
  if (typeof data !== "object" || data === null) {
    return "Route analysis request failed. Please try again.";
  }

  if ("detail" in data && typeof data.detail === "string") {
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

    if (typeof value === "object" && value !== null) {
      Object.values(value).forEach(collectMessages);
    }
  }

  collectMessages(data);

  return messages.length > 0
    ? messages.join(" ")
    : "Route analysis request failed. Please try again.";
}

function isRouteAnalysisResponse(
  data: unknown
): data is RouteAnalysisResponse {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const response = data as Record<string, unknown>;

  const validAnalysisStatuses = [
    "RECOMMENDED",
    "NO_SAFE_ROUTE",
    "INSUFFICIENT_DATA",
  ];

  const validProviderStatuses = [
    "AVAILABLE",
    "REQUEST_FAILED",
    "RESPONSE_FAILED",
    "INVALID_DATA",
  ];

  return (
    validAnalysisStatuses.includes(
      response.analysis_status as string
    ) &&
    validProviderStatuses.includes(
      response.weather_provider_status as string
    ) &&
    (typeof response.recommended_route_id === "string" ||
      response.recommended_route_id === null) &&
    Array.isArray(response.routes)
  );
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
