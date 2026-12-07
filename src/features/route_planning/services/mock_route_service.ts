import type {
  RouteAnalysisRequest,
  RouteAnalysisResponse,
  GeoJSONPosition,
} from "@/features/route_planning/types/route";

import type {
  CheckpointForecast,
  RiskLevel,
  RouteCheckpoint,
  RouteRiskSegment,
  WeatherConditions,
} from "@/features/route_planning/types/weather";

import type { RouteService } from "./route_service";

const ROUTE_CONFIGS = [
  {
    id: "route-1",
    name: "Fastest Route",
    distanceMiles: 215,
    durationMinutes: 240,
    offsetDirection: -1,
    segmentRisks: ["LOW", "MODERATE", "MODERATE", "HIGH"],
    checkpointRisk: "LOW",
    riskSummary: {
      low: 4,
      moderate: 3,
      high: 2,
      severe: 0,
      no_travel: 0,
    },
    weather: {
      temperature_f: 48,
      wind_speed_mph: 8,
      precipitation_probability: 10,
      visibility_miles: 10,
      description: "Clear skies",
    },
    forecasts: [
      {
        riskLevel: "LOW",
        weather: {
          temperature_f: 48,
          wind_speed_mph: 8,
          precipitation_probability: 10,
          visibility_miles: 10,
          description: "Clear skies",
        },
      },
      {
        riskLevel: "MODERATE",
        weather: {
          temperature_f: 42,
          wind_speed_mph: 15,
          precipitation_probability: 40,
          visibility_miles: 7,
          description: "Light rain",
        },
      },
      {
        riskLevel: "HIGH",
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
  {
    id: "route-2",
    name: "Weather-Safe Route",
    distanceMiles: 228,
    durationMinutes: 265,
    offsetDirection: 0,
    segmentRisks: ["LOW", "LOW", "LOW", "MODERATE"],
    checkpointRisk: "LOW",
    riskSummary: {
      low: 7,
      moderate: 2,
      high: 0,
      severe: 0,
      no_travel: 0,
    },
    weather: {
      temperature_f: 46,
      wind_speed_mph: 7,
      precipitation_probability: 5,
      visibility_miles: 10,
      description: "Clear skies",
    },
    forecasts: [
      {
        riskLevel: "LOW",
        weather: {
          temperature_f: 46,
          wind_speed_mph: 7,
          precipitation_probability: 5,
          visibility_miles: 10,
          description: "Clear skies",
        },
      },
      {
        riskLevel: "LOW",
        weather: {
          temperature_f: 43,
          wind_speed_mph: 9,
          precipitation_probability: 15,
          visibility_miles: 9,
          description: "Partly cloudy",
        },
      },
      {
        riskLevel: "MODERATE",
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
  {
    id: "route-3",
    name: "Alternative Route",
    distanceMiles: 242,
    durationMinutes: 285,
    offsetDirection: 1,
    segmentRisks: ["LOW", "MODERATE", "HIGH", "SEVERE"],
    checkpointRisk: "MODERATE",
    riskSummary: {
      low: 3,
      moderate: 3,
      high: 2,
      severe: 1,
      no_travel: 0,
    },
    weather: {
      temperature_f: 40,
      wind_speed_mph: 20,
      precipitation_probability: 55,
      visibility_miles: 5,
      description: "Rain and strong winds",
    },
    forecasts: [
      {
        riskLevel: "MODERATE",
        weather: {
          temperature_f: 40,
          wind_speed_mph: 20,
          precipitation_probability: 55,
          visibility_miles: 5,
          description: "Rain and strong winds",
        },
      },
      {
        riskLevel: "HIGH",
        weather: {
          temperature_f: 36,
          wind_speed_mph: 27,
          precipitation_probability: 75,
          visibility_miles: 3,
          description: "Heavy rain",
        },
      },
      {
        riskLevel: "SEVERE",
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
] as const;

const ROUTE_FRACTIONS = [0, 0.25, 0.5, 0.75, 1];

function createRouteGeometry(
  origin: RouteAnalysisRequest["origin"],
  destination: RouteAnalysisRequest["destination"],
  offsetDirection: number
): GeoJSONPosition[] {
  const longitudeDifference = destination.longitude - origin.longitude;
  const latitudeDifference = destination.latitude - origin.latitude;

  const distance = Math.hypot(
    longitudeDifference,
    latitudeDifference
  );

  // A perpendicular direction creates a small illustrative route variation.
  const safeDistance = distance || 1;
  const perpendicularLongitude = -latitudeDifference / safeDistance;
  const perpendicularLatitude = longitudeDifference / safeDistance;

  const offsetMagnitude = Math.min(distance * 0.06, 0.35);

  return ROUTE_FRACTIONS.map((fraction): GeoJSONPosition => {
    const curveOffset =
      Math.sin(Math.PI * fraction) *
      offsetMagnitude *
      offsetDirection;

    const longitude =
      origin.longitude +
      longitudeDifference * fraction +
      perpendicularLongitude * curveOffset;

    const latitude =
      origin.latitude +
      latitudeDifference * fraction +
      perpendicularLatitude * curveOffset;

    return [longitude, latitude];
  });
}

function createRiskSegments(
  routeId: string,
  coordinates: GeoJSONPosition[],
  riskLevels: readonly RiskLevel[]
): RouteRiskSegment[] {
  return riskLevels.map((riskLevel, index) => ({
    id: `${routeId}-segment-${index + 1}`,
    coordinates: [coordinates[index], coordinates[index + 1]],
    risk_level: riskLevel,
  }));
}

function addMinutes(date: Date, minutes: number): string {
  return new Date(date.getTime() + minutes * 60_000).toISOString();
}

function createForecasts(
  departureDate: Date,
  forecastData: readonly {
    riskLevel: RiskLevel;
    weather: WeatherConditions;
  }[]
): CheckpointForecast[] {
  return forecastData.map((forecast, index) => {
    const forecastHour = index * 24;

    return {
      forecast_hour: forecastHour,
      estimated_time: addMinutes(departureDate, forecastHour * 60),
      risk_level: forecast.riskLevel,
      weather: { ...forecast.weather },
    };
  });
}

function createCheckpoint(
  routeId: string,
  coordinates: GeoJSONPosition[],
  departureDate: Date,
  durationMinutes: number,
  riskLevel: RiskLevel,
  weather: WeatherConditions,
  forecasts: readonly {
    riskLevel: RiskLevel;
    weather: WeatherConditions;
  }[]
): RouteCheckpoint {
  const midpoint = coordinates[2];
  const eta = addMinutes(departureDate, durationMinutes / 2);
  const etaDate = new Date(eta);

  return {
    id: `${routeId}-checkpoint-1`,
    name: "Midpoint Checkpoint",
    longitude: midpoint[0],
    latitude: midpoint[1],
    eta,
    risk_level: riskLevel,
    weather: { ...weather },
    forecasts: createForecasts(etaDate, forecasts),
  };
}

function createMockResponse(
  request: RouteAnalysisRequest
): RouteAnalysisResponse {
  const departureDate = new Date(request.departure_time);

  const routes = ROUTE_CONFIGS.map((config) => {
    const coordinates = createRouteGeometry(
      request.origin,
      request.destination,
      config.offsetDirection
    );

    return {
      id: config.id,
      name: config.name,
      distance_miles: config.distanceMiles,
      duration_minutes: config.durationMinutes,
      geometry: {
        type: "LineString" as const,
        coordinates,
      },
      risk_summary: { ...config.riskSummary },
      risk_segments: createRiskSegments(
        config.id,
        coordinates,
        config.segmentRisks
      ),
      checkpoints: [
        createCheckpoint(
          config.id,
          coordinates,
          departureDate,
          config.durationMinutes,
          config.checkpointRisk,
          config.weather,
          config.forecasts
        ),
      ],
    };
  });

  return {
    recommended_route_id: "route-2",
    routes,
  };
}

export class MockRouteService implements RouteService {
  async analyzeRoute(
    request: RouteAnalysisRequest,
    signal?: AbortSignal
  ): Promise<RouteAnalysisResponse> {
    if (signal?.aborted) {
      throw new Error("Route analysis request was cancelled.");
    }

    await new Promise<void>((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        signal?.removeEventListener("abort", handleAbort);
        resolve();
      }, 800);

      const handleAbort = () => {
        clearTimeout(timeoutId);
        reject(new Error("Route analysis request was cancelled."));
      };

      signal?.addEventListener("abort", handleAbort, { once: true });
    });

    if (signal?.aborted) {
      throw new Error("Route analysis request was cancelled.");
    }

    return createMockResponse(request);
  }
}
