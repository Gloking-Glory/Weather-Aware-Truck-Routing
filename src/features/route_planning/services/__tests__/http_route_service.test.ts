import { HttpRouteService } from "../http_route_service";

import type { RouteAnalysisRequest, RouteAnalysisResponse, } from "@/features/route_planning/types/route";

const BASE_URL = "https://example.com";

const request: RouteAnalysisRequest = {
  origin: {
    name: "Lagos",
    latitude: 6.5244,
    longitude: 3.3792,
  },
  destination: {
    name: "Ibadan",
    latitude: 7.3775,
    longitude: 3.947,
  },
  departure_time: "2026-12-11T08:00:00+01:00",
  load_weight_lbs: 25000,
  sampling_interval_miles: 25,
};

const responseData: RouteAnalysisResponse = {
  analysis_status: "INSUFFICIENT_DATA",
  recommended_route_id: null,
  weather_provider_status: "AVAILABLE",
  routes: [],
};

function createResponse(
  body: unknown,
  status = 200
): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
  } as unknown as Response;
}

describe("HttpRouteService", () => {
  let service: HttpRouteService;
  let fetchMock: jest.Mock;
  const originalFetch = global.fetch;

  beforeEach(() => {
    service = new HttpRouteService(BASE_URL);
    
    fetchMock = jest.fn();
    global.fetch = fetchMock;
  });

  afterEach(() => {
    jest.restoreAllMocks();

    if (originalFetch) {
      global.fetch = originalFetch;
    } else {
      Reflect.deleteProperty(global, "fetch");
    }
  });

  it("sends a POST request with the expected URL, headers, and body", async () => {
    fetchMock.mockResolvedValue(createResponse(responseData));

    await service.analyzeRoute(request);

    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE_URL}/api/v1/routes/analyze/`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
        signal: undefined,
      }
    );
  });

  it("removes trailing slashes from the base URL", async () => {
    service = new HttpRouteService(`${BASE_URL}/`);

    fetchMock.mockResolvedValue(createResponse(responseData));

    await service.analyzeRoute(request);

    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE_URL}/api/v1/routes/analyze/`,
      expect.any(Object)
    );
  });

  it("returns the parsed route analysis response", async () => {
    fetchMock.mockResolvedValue(createResponse(responseData));

    const result = await service.analyzeRoute(request);

    expect(result).toEqual(responseData);
  });


  it("accepts a valid recommended response with a complete route", async () => {
    const recommendedResponse: RouteAnalysisResponse = {
      analysis_status: "RECOMMENDED",
      recommended_route_id: "route-1",
      weather_provider_status: "AVAILABLE",
      routes: [
        {
          id: "route-1",
          name: "Recommended Route",
          distance_miles: 100,
          duration_minutes: 120,
          geometry: {
            type: "LineString",
            coordinates: [
              [3.3792, 6.5244],
              [3.947, 7.3775],
            ],
          },
          risk_summary_miles: {
            low_miles: 100,
            moderate_miles: 0,
            high_miles: 0,
            severe_miles: 0,
            no_travel_miles: 0,
            partially_assessed_miles: 0,
            unavailable_miles: 0,
            average_risk_score: 0,
            assessment_status: "COMPLETE",
          },
          risk_segments: [
            {
              id: "segment-1",
              start_checkpoint_index: 0,
              end_checkpoint_index: 1,
              start_distance_miles: 0,
              end_distance_miles: 100,
              distance_miles: 100,
              geometry: {
                type: "LineString",
                coordinates: [
                  [3.3792, 6.5244],
                  [3.947, 7.3775],
                ],
              },
              risk_level: "LOW",
              assessment_status: "COMPLETE",
              forecasts: [
                {
                  forecast_hour: 0,
                  estimated_time: "2026-12-11T08:00:00+01:00",
                  sample_time: "2026-12-11T08:00:00+01:00",
                  risk_level: "LOW",
                  assessment_status: "COMPLETE",
                },
              ],
            },
          ],
          checkpoints: [
            {
              checkpoint_index: 0,
              distance_miles: 0,
              latitude: 6.5244,
              longitude: 3.3792,
              estimated_arrival_time: "2026-12-11T08:00:00+01:00",
              forecast_status: "COMPLETE",
              available_forecast_hours: 1,
              missing_forecast_hours: [],
              weather_sample_time: "2026-12-11T08:00:00+01:00",
              risk_level: "LOW",
              risk_assessment_status: "COMPLETE",
              weather: {
                sample_time: "2026-12-11T08:00:00+01:00",
                temperature_f: 48,
                wind_speed_mph: 8,
                rain_inches: 0,
                showers_inches: 0,
                rainfall_inches: 0,
                snowfall_inches: 0,
                precipitation_probability_percent: 10,
                visibility_meters: 16093,
                weather_code: 0,
              },
              forecasts: [
                {
                  forecast_hour: 0,
                  estimated_time: "2026-12-11T08:00:00+01:00",
                  sample_time: "2026-12-11T08:00:00+01:00",
                  weather: {
                    sample_time: "2026-12-11T08:00:00+01:00",
                    temperature_f: 48,
                    wind_speed_mph: 8,
                    rain_inches: 0,
                    showers_inches: 0,
                    rainfall_inches: 0,
                    snowfall_inches: 0,
                    precipitation_probability_percent: 10,
                    visibility_meters: 16093,
                    weather_code: 0,
                  },
                  risk: {
                    wind_risk: "LOW",
                    rain_risk: "LOW",
                    snow_risk: "LOW",
                    overall_risk: "LOW",
                    assessment_status: "COMPLETE",
                  },
                },
              ],
            },
          ],
        },
      ],
    };

    fetchMock.mockResolvedValue(createResponse(recommendedResponse));

    const result = await service.analyzeRoute(request);

    expect(result).toEqual(recommendedResponse);
  });

  it("forwards the abort signal to fetch", async () => {
    fetchMock.mockResolvedValue(createResponse(responseData));

    const controller = new AbortController();

    await service.analyzeRoute(request, controller.signal);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        signal: controller.signal,
      })
    );
  });

  it("throws the backend detail message for unsuccessful responses", async () => {
    fetchMock.mockResolvedValue(
      createResponse(
        { detail: "Route analysis is temporarily unavailable. Please try again." },
        503
      )
    );

    await expect(
      service.analyzeRoute(request)
    ).rejects.toThrow(
      "Route analysis is temporarily unavailable. Please try again."
    );
  });

  it("collects field validation messages from the backend", async () => {
    fetchMock.mockResolvedValue(
      createResponse(
        {
          load_weight_lbs: ["Ensure this value is greater than or equal to 1."],
          departure_time: ["Datetime must include timezone information."],
        },
        400
      )
    );

    await expect(
      service.analyzeRoute(request)
    ).rejects.toThrow(
      "Ensure this value is greater than or equal to 1. Datetime must include timezone information."
    );
  });

  it("throws a useful error when the response contains invalid JSON", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockRejectedValue(new Error("Invalid JSON")),
    } as unknown as Response);

    await expect(
      service.analyzeRoute(request)
    ).rejects.toThrow(
      "The route analysis service returned an invalid response."
    );
  });

  it("rejects a response with an invalid response structure", async () => {
    fetchMock.mockResolvedValue(
      createResponse({
        analysis_status: "UNKNOWN",
        recommended_route_id: null,
        weather_provider_status: "AVAILABLE",
        routes: [],
      })
    );

    await expect(
      service.analyzeRoute(request)
    ).rejects.toThrow(
      "The route analysis service returned an invalid response."
    );
  });

  it("rejects a response containing an invalid route structure", async () => {
    fetchMock.mockResolvedValue(
      createResponse({
        ...responseData,
        routes: [
          {
            id: "route-1",
            name: "Route 1",
          },
        ],
      })
    );

    await expect(
      service.analyzeRoute(request)
    ).rejects.toThrow(
      "The route analysis service returned an invalid response."
    );
  });

  it("throws a connection error when fetch fails", async () => {
    fetchMock.mockRejectedValue(new Error("Network failure"));

    await expect(
      service.analyzeRoute(request)
    ).rejects.toThrow(
      "Unable to connect to the route analysis service. Please try again."
    );
  });

  it("preserves abort errors", async () => {
    const abortError = new Error("The request was aborted.");
    abortError.name = "AbortError";

    fetchMock.mockRejectedValue(abortError);

    await expect(
      service.analyzeRoute(request)
    ).rejects.toThrow(abortError);
  });

  it("rejects requests when the base URL is empty", async () => {
    service = new HttpRouteService("");

    await expect(
      service.analyzeRoute(request)
    ).rejects.toThrow(
      "Route analysis API base URL is not configured."
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a recommended route ID that does not exist in the routes", async () => {
    fetchMock.mockResolvedValue(
      createResponse({
        ...responseData,
        analysis_status: "RECOMMENDED",
        recommended_route_id: "missing-route",
      })
    );

    await expect(
      service.analyzeRoute(request)
    ).rejects.toThrow(
      "The route analysis service returned an invalid response."
    );
  });

  it("rejects a recommended response with a null route ID", async () => {
    fetchMock.mockResolvedValue(
      createResponse({
        ...responseData,
        analysis_status: "RECOMMENDED",
        recommended_route_id: null,
      })
    );

    await expect(
      service.analyzeRoute(request)
    ).rejects.toThrow(
      "The route analysis service returned an invalid response."
    );
  });
});
