import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import Home from "../page";

import { routeService } from "@/features/route_planning/services/route_service_instance";

import type { LocationSelection } from "@/features/route_planning/types/location";
import type { RouteAnalysisResponse, RouteAlternative, } from "@/features/route_planning/types/route";
import type {
  AssessmentStatus,
  RiskLevel,
  WeatherConditions,
} from "@/features/route_planning/types/weather";

jest.mock("@/features/route_planning/components/route_map", () => ({
  __esModule: true,
  default: ({
    routes,
    selectedRouteId,
    selectedCheckpointIndex,
    onSelectCheckpoint,
  }: {
    routes: RouteAlternative[];
    selectedRouteId: string;
    selectedCheckpointIndex: number | null;
    onSelectCheckpoint: (checkpointIndex: number) => void;
  }) => (
    <div
      data-testid="route-map"
      data-routes-count={routes.length}
      data-selected-route-id={selectedRouteId}
      data-selected-checkpoint-index={selectedCheckpointIndex}
    >
      <button
        type="button"
        onClick={() => onSelectCheckpoint(2)}
      >
        Select checkpoint 3
      </button>
    </div>
  ),
}));

jest.mock(
  "@/features/route_planning/components/location_autocomplete",
  () => ({
    LocationAutocomplete: ({
      label,
      onChange,
    }: {
      label: string;
      onChange: (location: LocationSelection | null) => void;
    }) => {
      const locations: Record<string, LocationSelection> = {
        Origin: {
          name: "Ibadan",
          latitude: 7.3775,
          longitude: 3.947,
        },
        Destination: {
          name: "Lagos",
          latitude: 6.5244,
          longitude: 3.3792,
        },
      };

      return (
        <button
          type="button"
          onClick={() => onChange(locations[label])}
        >
          Select {label}
        </button>
      );
    },
  })
);

// Mock the service boundary while keeping the real mutation hook.
jest.mock(
  "@/features/route_planning/services/route_service_instance",
  () => ({
    routeService: {
      analyzeRoute: jest.fn(),
    },
  })
);

const mockAnalyzeRoute = jest.mocked(routeService.analyzeRoute);

const createWeather = (temperature: number, rain = 0): WeatherConditions => ({
  sample_time: "2026-12-11T10:00:00.000Z",
  temperature_f: temperature,
  wind_speed_mph: 10,
  rain_inches: rain,
  showers_inches: 0,
  rainfall_inches: rain,
  snowfall_inches: 0,
  precipitation_probability_percent: rain > 0 ? 60 : 20,
  visibility_meters: 16093.44,
  weather_code: 0,
});

const createForecast = (
  forecastHour: number,
  temperature: number,
  riskLevel: RiskLevel,
  rain = 0
) => ({
  forecast_hour: forecastHour,
  estimated_time: new Date(
    Date.UTC(2026, 11, 11 + forecastHour / 24, 10)
  ).toISOString(),
  sample_time: "2026-12-11T09:00:00.000Z",
  weather: createWeather(temperature, rain),
  risk: {
    wind_risk: "LOW" as RiskLevel,
    rain_risk: riskLevel,
    snow_risk: "LOW" as RiskLevel,
    overall_risk: riskLevel,
    assessment_status: "COMPLETE" as AssessmentStatus,
  },
});

const createRoute = (
  id: string,
  name: string,
  temperature: number
): RouteAlternative => {
  const forecasts = [
    createForecast(0, temperature, "LOW"),
    createForecast(24, temperature - 5, "MODERATE", 0.1),
    createForecast(48, temperature - 10, "HIGH", 0.3),
  ];

  return {
    id,
    name,
    distance_miles: 215,
    duration_minutes: 240,
    geometry: {
      type: "LineString",
      coordinates: [
        [3.947, 7.3775],
        [3.7, 7.1],
        [3.3792, 6.5244],
      ],
    },
    risk_summary_miles: {
      low_miles: 4,
      moderate_miles: 2,
      high_miles: 0,
      severe_miles: 0,
      no_travel_miles: 0,
      partially_assessed_miles: 0,
      unavailable_miles: 0,
      average_risk_score: 1,
      assessment_status: "COMPLETE",
    },
    risk_segments: [
      {
        id: `${id}-segment-1`,
        start_checkpoint_index: 0,
        end_checkpoint_index: 1,
        start_distance_miles: 0,
        end_distance_miles: 10,
        distance_miles: 10,
        geometry: {
          type: "LineString",
          coordinates: [
            [3.947, 7.3775],
            [3.7, 7.1],
          ],
        },
        risk_level: "LOW",
        assessment_status: "COMPLETE",
        forecasts: forecasts.map((forecast) => ({
          forecast_hour: forecast.forecast_hour,
          estimated_time: forecast.estimated_time,
          sample_time: forecast.sample_time,
          risk_level: forecast.risk.overall_risk,
          assessment_status: "COMPLETE" as AssessmentStatus,
        })),
      },
    ],
    checkpoints: [
      {
        checkpoint_index: 1,
        distance_miles: 10,
        latitude: 7.1,
        longitude: 3.7,
        estimated_arrival_time: "2026-12-11T10:00:00.000Z",
        forecast_status: "COMPLETE",
        available_forecast_hours: 3,
        missing_forecast_hours: [],
        weather_sample_time: "2026-12-11T09:00:00.000Z",
        risk_level: "LOW",
        risk_assessment_status: "COMPLETE",
        weather: createWeather(temperature),
        forecasts,
      },
      {
        checkpoint_index: 2,
        distance_miles: 20,
        latitude: 7.0,
        longitude: 3.6,
        estimated_arrival_time: "2026-12-11T11:00:00.000Z",
        forecast_status: "COMPLETE",
        available_forecast_hours: 3,
        missing_forecast_hours: [],
        weather_sample_time: "2026-12-11T10:00:00.000Z",
        risk_level: "LOW",
        risk_assessment_status: "COMPLETE",
        weather: createWeather(temperature - 1),
        forecasts: [
          createForecast(0, temperature - 1, "LOW"),
          createForecast(24, temperature - 6, "MODERATE", 0.1),
          createForecast(48, temperature - 11, "HIGH", 0.3),
        ],
      },
    ],
  };
};

const createAnalysisResponse = (): RouteAnalysisResponse => ({
  analysis_status: "RECOMMENDED",
  recommended_route_id: "route-2",
  weather_provider_status: "AVAILABLE",
  routes: [
    createRoute("route-1", "Fastest Route", 48),
    createRoute("route-2", "Weather-Safe Route", 46),
    createRoute("route-3", "Alternative Route", 40),
  ],
});

const createFutureDateTime = (): string => {
  const date = new Date();
  date.setDate(date.getDate() + 1);

  const pad = (value: number): string => String(value).padStart(2, "0");

  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  ].join("T");
};

const submitValidForm = (): void => {
  fireEvent.click(screen.getByRole("button", { name: "Select Origin" }));
  fireEvent.click(
    screen.getByRole("button", { name: "Select Destination" })
  );

  const departureInput = document.getElementById("departure-time");

  if (!(departureInput instanceof HTMLInputElement)) {
    throw new Error("Departure date and time input was not found.");
  }

  fireEvent.change(departureInput, {
    target: { value: createFutureDateTime() },
  });

  fireEvent.change(screen.getByLabelText(/truck load weight/i), {
    target: { value: "35000" },
  });

  const submitButton = screen.getByRole("button", {
    name: "Analyze routes",
  });

  const form = submitButton.closest("form");

  if (!form) {
    throw new Error("Route planning form was not found.");
  }

  fireEvent.submit(form);
};

const renderHome = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <Home />
    </QueryClientProvider>
  );
};

describe("Home page integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the initial dashboard and idle state", () => {
    renderHome();

    expect(
      screen.getByRole("heading", {
        name: "Weather-Aware Truck Routing",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Your route analysis will appear here")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Analyze routes" })
    ).toBeEnabled();

    expect(screen.queryByTestId("route-map")).not.toBeInTheDocument();
  });

  it("shows the loading state while route analysis is pending", async () => {
    mockAnalyzeRoute.mockReturnValue(
      new Promise<RouteAnalysisResponse>(() => {})
    );

    renderHome();
    submitValidForm();

    expect(
      await screen.findByText("Analyzing alternative routes...")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Analyzing routes..." })
    ).toBeDisabled();
  });

  it("displays the returned routes and selects the backend-recommended route", async () => {
    const response = createAnalysisResponse();

    mockAnalyzeRoute.mockResolvedValue(response);

    renderHome();
    submitValidForm();

    expect(await screen.findByTestId("route-map")).toBeInTheDocument();

    expect(screen.getByTestId("route-map")).toHaveAttribute(
      "data-routes-count",
      "3"
    );

    expect(screen.getByTestId("route-map")).toHaveAttribute(
      "data-selected-route-id",
      "route-2"
    );

    expect(screen.getByText("Fastest Route")).toBeInTheDocument();
    expect(screen.getByText("Weather-Safe Route")).toBeInTheDocument();
    expect(screen.getByText("Alternative Route")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Weather-Safe Route/ })
    ).toHaveAttribute("aria-pressed", "true");

    expect(
      screen.getByRole("region", {
        name: /Weather details for checkpoint 2/i,
      })
    ).toBeInTheDocument();
  });

  it("updates the selected route and checkpoint without submitting another analysis", async () => {
    mockAnalyzeRoute.mockResolvedValue(createAnalysisResponse());

    renderHome();
    submitValidForm();

    await screen.findByTestId("route-map");

    fireEvent.click(
      screen.getByRole("button", { name: /Fastest Route/ })
    );

    expect(screen.getByTestId("route-map")).toHaveAttribute(
      "data-selected-route-id",
      "route-1"
    );

    expect(
      screen.getByRole("region", {
        name: /Weather details for checkpoint 2/i,
      })
    ).toBeInTheDocument();

    expect(mockAnalyzeRoute).toHaveBeenCalledTimes(1);
  });

  it("updates checkpoint weather when another forecast period is selected", async () => {
    mockAnalyzeRoute.mockResolvedValue(createAnalysisResponse());

    renderHome();
    submitValidForm();

    await screen.findByTestId("route-map");

    expect(screen.getByText("46 °F")).toBeInTheDocument();

    fireEvent.change(
      screen.getByRole("slider", { name: "Forecast hour" }),
      { target: { value: "24" } }
    );

    expect(screen.getByText("41 °F")).toBeInTheDocument();

    expect(mockAnalyzeRoute).toHaveBeenCalledTimes(1);
  });

  it("displays an error when route analysis fails and allows the user to dismiss it", async () => {
    mockAnalyzeRoute.mockRejectedValue(
      new Error("Unable to connect to the route service.")
    );

    renderHome();
    submitValidForm();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to connect to the route service."
    );

    expect(
      screen.getByRole("heading", { name: "Route analysis failed" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss error" }));

    await waitFor(() => {
      expect(
        screen.getByText("Your route analysis will appear here")
      ).toBeInTheDocument();
    });

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("does not render the checkpoint panel when the selected route has no checkpoints", async () => {
    const response = createAnalysisResponse();

    const recommendedRoute = response.routes.find(
      (route) => route.id === "route-2"
    );

    if (!recommendedRoute) {
      throw new Error("Recommended route was not found.");
    }

    recommendedRoute.checkpoints = [];

    mockAnalyzeRoute.mockResolvedValue(response);

    renderHome();
    submitValidForm();

    expect(await screen.findByTestId("route-map")).toBeInTheDocument();

    expect(
      screen.queryByRole("region", {
        name: /Weather details for/,
      })
    ).not.toBeInTheDocument();
  });

  it("updates the weather panel when another checkpoint is selected", async () => {
    mockAnalyzeRoute.mockResolvedValue(createAnalysisResponse());

    renderHome();
    submitValidForm();

    await screen.findByTestId("route-map");

    expect(screen.getByText("Checkpoint 2 · 10 miles")).toBeInTheDocument();
    expect(screen.getByText("46 °F")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Select checkpoint 3" })
    );

    expect(screen.getByText("Checkpoint 3 · 20 miles")).toBeInTheDocument();
    expect(screen.getByText("45 °F")).toBeInTheDocument();

    expect(
      screen.getByTestId("route-map")
    ).toHaveAttribute("data-selected-checkpoint-index", "2");

    expect(mockAnalyzeRoute).toHaveBeenCalledTimes(1);
  });

  it("displays the no safe route outcome and allows route inspection without recommending a route", async () => {
    const response = createAnalysisResponse();

    response.analysis_status = "NO_SAFE_ROUTE";
    response.recommended_route_id = null;

    // Every route must contain a known NO_TRAVEL hazard.
    response.routes.forEach((route) => {
      route.risk_segments[0].risk_level = "NO_TRAVEL";
      route.risk_summary_miles.no_travel_miles = 10;
    });

    mockAnalyzeRoute.mockResolvedValue(response);

    renderHome();
    submitValidForm();

    // The analysis outcome is displayed.
    expect(
      await screen.findByText("NO SAFE ROUTE")
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "No safe route could be recommended. Every available route contains a known no-travel hazard."
      )
    ).toBeInTheDocument();

    // The first available route is selected for inspection.
    expect(screen.getByTestId("route-map")).toHaveAttribute(
      "data-selected-route-id",
      "route-1"
    );

    // All available routes remain visible.
    expect(screen.getByText("Fastest Route")).toBeInTheDocument();
    expect(screen.getByText("Weather-Safe Route")).toBeInTheDocument();
    expect(screen.getByText("Alternative Route")).toBeInTheDocument();

    // No route is incorrectly labelled as recommended.
    expect(
      screen.queryByText("Recommended")
    ).not.toBeInTheDocument();

    // The first route is selected.
    expect(
      screen.getByRole("button", { name: /Fastest Route/ })
    ).toHaveAttribute("aria-pressed", "true");

    // The user can select another route.
    fireEvent.click(
      screen.getByRole("button", { name: /Alternative Route/ })
    );

    expect(screen.getByTestId("route-map")).toHaveAttribute(
      "data-selected-route-id",
      "route-3"
    );

    expect(
      screen.getByRole("button", { name: /Alternative Route/ })
    ).toHaveAttribute("aria-pressed", "true");

    // Changing the selected route does not submit another analysis.
    expect(mockAnalyzeRoute).toHaveBeenCalledTimes(1);
  });

  it("displays the insufficient data outcome and empty state when no routes are returned", async () => {
    const response = createAnalysisResponse();

    response.analysis_status = "INSUFFICIENT_DATA";
    response.recommended_route_id = null;
    response.routes = [];

    mockAnalyzeRoute.mockResolvedValue(response);

    renderHome();
    submitValidForm();

    // The analysis outcome is displayed.
    expect(
      await screen.findByText("INSUFFICIENT DATA")
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "There isn't enough complete assessment data to recommend a route."
      )
    ).toBeInTheDocument();

    // The empty state is displayed.
    expect(
      screen.getByRole("heading", {
        name: "No alternative routes available",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "The analysis did not return any routes to compare. Review the analysis outcome above for more information."
      )
    ).toBeInTheDocument();

    // No map or route cards should be rendered.
    expect(screen.queryByTestId("route-map")).not.toBeInTheDocument();

    expect(
      screen.queryByRole("region", { name: "Alternative routes" })
    ).not.toBeInTheDocument();

    expect(screen.queryByText("Fastest Route")).not.toBeInTheDocument();

    // The backend service was called only once.
    expect(mockAnalyzeRoute).toHaveBeenCalledTimes(1);
  });
});
