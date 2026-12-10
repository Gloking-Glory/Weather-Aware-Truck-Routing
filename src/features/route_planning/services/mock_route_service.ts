import type {
  RouteAnalysisRequest,
  RouteAnalysisResponse,
  GeoJSONPosition,
} from "@/features/route_planning/types/route";

import type {
  AssessmentStatus,
  CheckpointForecast,
  RiskLevel,
  RouteCheckpoint,
  RouteRiskSegment,
  WeatherConditions,
} from "@/features/route_planning/types/weather";

import type { RouteService } from "./route_service";

interface RouteConfig {
  id: string;
  name: string;
  distanceMiles: number;
  durationMinutes: number;
  offsetDirection: number;
  segmentRisks: RiskLevel[];
  checkpointRisk: RiskLevel;
  weather: Omit<WeatherConditions, "sample_time">;
}

const ROUTE_CONFIGS: RouteConfig[] = [
  {
    id: "route-1",
    name: "Fastest Route",
    distanceMiles: 215,
    durationMinutes: 240,
    offsetDirection: -1,
    segmentRisks: ["LOW", "MODERATE", "MODERATE", "HIGH"],
    checkpointRisk: "LOW",
    weather: {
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
  },
  {
    id: "route-2",
    name: "Weather-Safe Route",
    distanceMiles: 228,
    durationMinutes: 265,
    offsetDirection: 0,
    segmentRisks: ["LOW", "LOW", "LOW", "MODERATE"],
    checkpointRisk: "LOW",
    weather: {
      temperature_f: 46,
      wind_speed_mph: 7,
      rain_inches: 0,
      showers_inches: 0,
      rainfall_inches: 0,
      snowfall_inches: 0,
      precipitation_probability_percent: 5,
      visibility_meters: 16093,
      weather_code: 1,
    },
  },
  {
    id: "route-3",
    name: "Alternative Route",
    distanceMiles: 242,
    durationMinutes: 285,
    offsetDirection: 1,
    segmentRisks: ["LOW", "MODERATE", "HIGH", "SEVERE"],
    checkpointRisk: "MODERATE",
    weather: {
      temperature_f: 40,
      wind_speed_mph: 20,
      rain_inches: 0.2,
      showers_inches: 0,
      rainfall_inches: 0.2,
      snowfall_inches: 0,
      precipitation_probability_percent: 55,
      visibility_meters: 8047,
      weather_code: 61,
    },
  },
];

const ROUTE_FRACTIONS = [0, 0.25, 0.5, 0.75, 1];

const FORECAST_HOURS = Array.from(
  { length: 49 },
  (_, index) => index
);

const METERS_PER_MILE = 1609.344;

function addMinutes(date: Date, minutes: number): string {
  return new Date(date.getTime() + minutes * 60_000).toISOString();
}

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

  const safeDistance = distance || 1;

  const perpendicularLongitude =
    -latitudeDifference / safeDistance;

  const perpendicularLatitude =
    longitudeDifference / safeDistance;

  const offsetMagnitude = Math.min(distance * 0.06, 0.35);

  return ROUTE_FRACTIONS.map((fraction): GeoJSONPosition => {
    const curveOffset =
      Math.sin(Math.PI * fraction) *
      offsetMagnitude *
      offsetDirection;

    return [
      origin.longitude +
        longitudeDifference * fraction +
        perpendicularLongitude * curveOffset,
      origin.latitude +
        latitudeDifference * fraction +
        perpendicularLatitude * curveOffset,
    ];
  });
}

function getCoordinateAtDistance(
  coordinates: GeoJSONPosition[],
  distanceMiles: number,
  totalDistanceMiles: number
): GeoJSONPosition {
  const position =
    (distanceMiles / totalDistanceMiles) * (coordinates.length - 1);

  const startIndex = Math.min(
    Math.floor(position),
    coordinates.length - 2
  );

  const fraction = position - startIndex;

  const start = coordinates[startIndex];
  const end = coordinates[startIndex + 1];

  return [
    start[0] + (end[0] - start[0]) * fraction,
    start[1] + (end[1] - start[1]) * fraction,
  ];
}

function createWeather(
  baseWeather: RouteConfig["weather"],
  sampleTime: string,
  forecastHour: number
): WeatherConditions {
  const weatherVariation = Math.sin(forecastHour / 6);

  return {
    ...baseWeather,
    sample_time: sampleTime,
    temperature_f: baseWeather.temperature_f === null
      ? null
      : Math.round(baseWeather.temperature_f + weatherVariation * 3),
  };
}

function getRiskForForecast(
  baseRisk: RiskLevel,
  forecastHour: number
): RiskLevel {
  if (baseRisk === "LOW" && forecastHour >= 36) {
    return "MODERATE";
  }

  if (baseRisk === "MODERATE" && forecastHour >= 36) {
    return "HIGH";
  }

  return baseRisk;
}

function createCheckpointForecasts(
  arrivalTime: Date,
  baseRisk: RiskLevel,
  baseWeather: RouteConfig["weather"]
): CheckpointForecast[] {
  return FORECAST_HOURS.map((forecastHour) => {
    const estimatedTime = addMinutes(
      arrivalTime,
      forecastHour * 60
    );

    const sampleTime = estimatedTime;

    const riskLevel = getRiskForForecast(
      baseRisk,
      forecastHour
    );

    return {
      forecast_hour: forecastHour,
      estimated_time: estimatedTime,
      sample_time: sampleTime,
      weather: createWeather(
        baseWeather,
        sampleTime,
        forecastHour
      ),
      risk: {
        wind_risk: riskLevel,
        rain_risk: riskLevel,
        snow_risk: "LOW",
        overall_risk: riskLevel,
        assessment_status: "COMPLETE",
      },
    };
  });
}

function createCheckpoints(
  coordinates: GeoJSONPosition[],
  departureDate: Date,
  durationMinutes: number,
  baseRisk: RiskLevel,
  baseWeather: RouteConfig["weather"],
  totalDistanceMiles: number,
  samplingIntervalMiles: number
): RouteCheckpoint[] {
  const checkpointDistances = [0];

  for (
    let distance = samplingIntervalMiles;
    distance < totalDistanceMiles;
    distance += samplingIntervalMiles
  ) {
    checkpointDistances.push(distance);
  }

  if (
    checkpointDistances[checkpointDistances.length - 1] !==
    totalDistanceMiles
  ) {
    checkpointDistances.push(totalDistanceMiles);
  }

  return checkpointDistances.map((distanceMiles, index) => {
    const fraction = distanceMiles / totalDistanceMiles;

    const coordinate = getCoordinateAtDistance(
      coordinates,
      distanceMiles,
      totalDistanceMiles
    );

    const estimatedArrivalTime = addMinutes(
      departureDate,
      durationMinutes * fraction
    );

    const arrivalDate = new Date(estimatedArrivalTime);

    const weather = createWeather(
      baseWeather,
      estimatedArrivalTime,
      0
    );

    return {
      checkpoint_index: index,
      distance_miles: distanceMiles,
      longitude: coordinate[0],
      latitude: coordinate[1],
      estimated_arrival_time: estimatedArrivalTime,
      forecast_status: "COMPLETE",
      available_forecast_hours: 49,
      missing_forecast_hours: [],
      weather_sample_time: weather.sample_time,
      risk_level: baseRisk,
      risk_assessment_status: "COMPLETE",
      weather,
      forecasts: createCheckpointForecasts(
        arrivalDate,
        baseRisk,
        baseWeather
      ),
    };
  });
}

function createRiskSegments(
  routeId: string,
  checkpoints: RouteCheckpoint[],
  risks: RiskLevel[],
  departureDate: Date,
  durationMinutes: number
): RouteRiskSegment[] {
  return checkpoints.slice(0, -1).map((checkpoint, index) => {
    const nextCheckpoint = checkpoints[index + 1];
    const riskLevel = risks[index % risks.length];

    const startDistanceMiles = checkpoint.distance_miles;
    const endDistanceMiles = nextCheckpoint.distance_miles;

    const segmentArrivalDate = new Date(
      departureDate.getTime() +
        durationMinutes *
          ((startDistanceMiles + endDistanceMiles) /
            (2 * checkpoints[checkpoints.length - 1].distance_miles)) *
          60_000
    );

    return {
      id: `${routeId}-segment-${index + 1}`,
      start_checkpoint_index: checkpoint.checkpoint_index,
      end_checkpoint_index: nextCheckpoint.checkpoint_index,
      start_distance_miles: startDistanceMiles,
      end_distance_miles: endDistanceMiles,
      distance_miles: endDistanceMiles - startDistanceMiles,
      geometry: {
        type: "LineString",
        coordinates: [
          [checkpoint.longitude, checkpoint.latitude],
          [nextCheckpoint.longitude, nextCheckpoint.latitude],
        ],
      },
      risk_level: riskLevel,
      assessment_status: "COMPLETE",
      forecasts: FORECAST_HOURS.map((forecastHour) => {
        const estimatedTime = addMinutes(
          segmentArrivalDate,
          forecastHour * 60
        );

        return {
          forecast_hour: forecastHour,
          estimated_time: estimatedTime,
          sample_time: estimatedTime,
          risk_level: getRiskForForecast(
            riskLevel,
            forecastHour
          ),
          assessment_status: "COMPLETE",
        };
      }),
    };
  });
}


function createRiskSummary(
  checkpoints: RouteCheckpoint[],
  risks: RiskLevel[]
) {
  const summary = {
    low_miles: 0,
    moderate_miles: 0,
    high_miles: 0,
    severe_miles: 0,
    no_travel_miles: 0,
    partially_assessed_miles: 0,
    unavailable_miles: 0,
    average_risk_score: null as number | null,
    assessment_status: "COMPLETE" as AssessmentStatus,
  };

  const severity: Record<RiskLevel, number> = {
    LOW: 0,
    MODERATE: 1,
    HIGH: 2,
    SEVERE: 3,
    NO_TRAVEL: 4,
  };

  let weightedRiskScore = 0;
  let totalDistanceMiles = 0;

  risks.forEach((risk, index) => {
    const startCheckpoint = checkpoints[index];
    const endCheckpoint = checkpoints[index + 1];

    if (!startCheckpoint || !endCheckpoint) {
      return;
    }

    const segmentDistance =
      endCheckpoint.distance_miles -
      startCheckpoint.distance_miles;

    const key = `${risk.toLowerCase()}_miles` as
      | "low_miles"
      | "moderate_miles"
      | "high_miles"
      | "severe_miles"
      | "no_travel_miles";

    summary[key] += segmentDistance;

    weightedRiskScore +=
      severity[risk] * segmentDistance;

    totalDistanceMiles += segmentDistance;
  });

  if (totalDistanceMiles > 0) {
    summary.average_risk_score =
      weightedRiskScore / totalDistanceMiles;
  }

  return summary;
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

    const checkpoints = createCheckpoints(
      coordinates,
      departureDate,
      config.durationMinutes,
      config.checkpointRisk,
      config.weather,
      config.distanceMiles,
      request.sampling_interval_miles
    );

    const segmentRisks = checkpoints
      .slice(0, -1)
      .map(
        (_, index) =>
          config.segmentRisks[index % config.segmentRisks.length]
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
      risk_summary_miles: createRiskSummary(
        checkpoints,
        segmentRisks
      ),
      risk_segments: createRiskSegments(
        config.id,
        checkpoints,
        segmentRisks,
        departureDate,
        config.durationMinutes
      ),
      checkpoints,
    };
  });

  return {
    analysis_status: "RECOMMENDED",
    recommended_route_id: "route-2",
    weather_provider_status: "AVAILABLE",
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

      signal?.addEventListener("abort", handleAbort, {
        once: true,
      });
    });

    if (signal?.aborted) {
      throw new Error("Route analysis request was cancelled.");
    }

    return createMockResponse(request);
  }
}
