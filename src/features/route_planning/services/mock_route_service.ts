import type {
  RouteAnalysisRequest,
  RouteAnalysisResponse,
} from "@/features/route_planning/types/route";

import type { RouteService } from "./route_service";

const MOCK_RESPONSE: RouteAnalysisResponse = {
  recommended_route_id: "route-2",
  routes: [
    {
      id: "route-1",
      name: "Fastest Route",
      distance_miles: 215,
      duration_minutes: 240,
      geometry: {
        type: "LineString",
        coordinates: [
          [-74.006, 40.7128],
          [-73.85, 40.95],
          [-73.65, 41.2],
          [-73.4, 41.45],
        ],
      },
      risk_summary: {
        low: 4,
        moderate: 3,
        high: 2,
        severe: 0,
        no_travel: 0,
      },
      risk_segments: [
        {
          id: "segment-1",
          coordinates: [
            [-74.006, 40.7128],
            [-73.85, 40.95],
          ],
          risk_level: "LOW",
        },
        {
          id: "segment-2",
          coordinates: [
            [-73.85, 40.95],
            [-73.65, 41.2],
          ],
          risk_level: "MODERATE",
        },
        {
          id: "segment-3",
          coordinates: [
            [-73.65, 41.2],
            [-73.4, 41.45],
          ],
          risk_level: "HIGH",
        },
      ],
      checkpoints: [
        {
          id: "checkpoint-1",
          name: "Checkpoint 1",
          latitude: 40.95,
          longitude: -73.85,
          eta: "2026-12-08T09:00:00Z",
          risk_level: "LOW",
          weather: {
            temperature_f: 48,
            wind_speed_mph: 8,
            precipitation_probability: 10,
            visibility_miles: 10,
            description: "Clear skies",
          },
          forecasts: [
            {
              forecast_hour: 0,
              estimated_time: "2026-12-08T09:00:00Z",
              risk_level: "LOW",
              weather: {
                temperature_f: 48,
                wind_speed_mph: 8,
                precipitation_probability: 10,
                visibility_miles: 10,
                description: "Clear skies",
              },
            },
            {
              forecast_hour: 24,
              estimated_time: "2026-12-09T09:00:00Z",
              risk_level: "MODERATE",
              weather: {
                temperature_f: 42,
                wind_speed_mph: 15,
                precipitation_probability: 40,
                visibility_miles: 7,
                description: "Light rain",
              },
            },
            {
              forecast_hour: 48,
              estimated_time: "2026-12-10T09:00:00Z",
              risk_level: "HIGH",
              weather: {
                temperature_f: 35,
                wind_speed_mph: 25,
                precipitation_probability: 70,
                visibility_miles: 4,
                description: "Heavy rain",
              },
            },
          ],
        },
      ],
    },
    {
      id: "route-2",
      name: "Weather-Safe Route",
      distance_miles: 228,
      duration_minutes: 265,
      geometry: {
        type: "LineString",
        coordinates: [
          [-74.006, 40.7128],
          [-73.9, 40.9],
          [-73.75, 41.15],
          [-73.55, 41.4],
        ],
      },
      risk_summary: {
        low: 7,
        moderate: 2,
        high: 0,
        severe: 0,
        no_travel: 0,
      },
      risk_segments: [
        {
          id: "segment-4",
          coordinates: [
            [-74.006, 40.7128],
            [-73.9, 40.9],
          ],
          risk_level: "LOW",
        },
        {
          id: "segment-5",
          coordinates: [
            [-73.9, 40.9],
            [-73.75, 41.15],
          ],
          risk_level: "LOW",
        },
        {
          id: "segment-6",
          coordinates: [
            [-73.75, 41.15],
            [-73.55, 41.4],
          ],
          risk_level: "MODERATE",
        },
      ],
      checkpoints: [
        {
          id: "checkpoint-2",
          name: "Checkpoint 1",
          latitude: 40.9,
          longitude: -73.9,
          eta: "2026-12-08T09:15:00Z",
          risk_level: "LOW",
          weather: {
            temperature_f: 46,
            wind_speed_mph: 7,
            precipitation_probability: 5,
            visibility_miles: 10,
            description: "Clear skies",
          },
          forecasts: [
            {
              forecast_hour: 0,
              estimated_time: "2026-12-08T09:15:00Z",
              risk_level: "LOW",
              weather: {
                temperature_f: 46,
                wind_speed_mph: 7,
                precipitation_probability: 5,
                visibility_miles: 10,
                description: "Clear skies",
              },
            },
            {
              forecast_hour: 24,
              estimated_time: "2026-12-09T09:15:00Z",
              risk_level: "LOW",
              weather: {
                temperature_f: 43,
                wind_speed_mph: 9,
                precipitation_probability: 15,
                visibility_miles: 9,
                description: "Partly cloudy",
              },
            },
            {
              forecast_hour: 48,
              estimated_time: "2026-12-10T09:15:00Z",
              risk_level: "MODERATE",
              weather: {
                temperature_f: 39,
                wind_speed_mph: 14,
                precipitation_probability: 35,
                visibility_miles: 8,
                description: "Cloudy",
              },
            },
          ],
        },
      ],
    },
    {
      id: "route-3",
      name: "Alternative Route",
      distance_miles: 242,
      duration_minutes: 285,
      geometry: {
        type: "LineString",
        coordinates: [
          [-74.006, 40.7128],
          [-73.95, 40.85],
          [-73.8, 41.1],
          [-73.6, 41.35],
        ],
      },
      risk_summary: {
        low: 3,
        moderate: 3,
        high: 2,
        severe: 1,
        no_travel: 0,
      },
      risk_segments: [
        {
          id: "segment-7",
          coordinates: [
            [-74.006, 40.7128],
            [-73.95, 40.85],
          ],
          risk_level: "LOW",
        },
        {
          id: "segment-8",
          coordinates: [
            [-73.95, 40.85],
            [-73.8, 41.1],
          ],
          risk_level: "MODERATE",
        },
        {
          id: "segment-9",
          coordinates: [
            [-73.8, 41.1],
            [-73.6, 41.35],
          ],
          risk_level: "SEVERE",
        },
      ],
      checkpoints: [
        {
          id: "checkpoint-3",
          name: "Checkpoint 1",
          latitude: 40.85,
          longitude: -73.95,
          eta: "2026-12-08T09:30:00Z",
          risk_level: "MODERATE",
          weather: {
            temperature_f: 40,
            wind_speed_mph: 20,
            precipitation_probability: 55,
            visibility_miles: 5,
            description: "Rain and strong winds",
          },
          forecasts: [
            {
              forecast_hour: 0,
              estimated_time: "2026-12-08T09:30:00Z",
              risk_level: "MODERATE",
              weather: {
                temperature_f: 40,
                wind_speed_mph: 20,
                precipitation_probability: 55,
                visibility_miles: 5,
                description: "Rain and strong winds",
              },
            },
            {
              forecast_hour: 24,
              estimated_time: "2026-12-09T09:30:00Z",
              risk_level: "HIGH",
              weather: {
                temperature_f: 36,
                wind_speed_mph: 27,
                precipitation_probability: 75,
                visibility_miles: 3,
                description: "Heavy rain",
              },
            },
            {
              forecast_hour: 48,
              estimated_time: "2026-12-10T09:30:00Z",
              risk_level: "SEVERE",
              weather: {
                temperature_f: 31,
                wind_speed_mph: 35,
                precipitation_probability: 90,
                visibility_miles: 2,
                description: "Severe weather conditions",
              },
            },
          ],
        },
      ],
    },
  ],
};

export class MockRouteService implements RouteService {
  async analyzeRoute(
    request: RouteAnalysisRequest,
    signal?: AbortSignal
  ): Promise<RouteAnalysisResponse> {
    await new Promise<void>((resolve, reject) => {
      const timeoutId = setTimeout(resolve, 800);

      signal?.addEventListener(
        "abort",
        () => {
          clearTimeout(timeoutId);
          reject(new Error("Route analysis request was cancelled."));
        },
        { once: true }
      );
    });

    if (signal?.aborted) {
      throw new Error("Route analysis request was cancelled.");
    }

    // Keep the request available for future mock-data customization.
    void request;

    return structuredClone(MOCK_RESPONSE);
  }
}
