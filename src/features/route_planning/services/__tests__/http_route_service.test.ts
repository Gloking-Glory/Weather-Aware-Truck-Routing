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
  analysis_status: "RECOMMENDED",
  recommended_route_id: "route-1",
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
});
