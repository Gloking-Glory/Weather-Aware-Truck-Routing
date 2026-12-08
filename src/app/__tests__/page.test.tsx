import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import Home from "../page";

import { routeService } from "@/features/route_planning/services/route_service_instance";

import type { LocationSelection } from "@/features/route_planning/types/location";
import type { RouteAnalysisResponse, RouteAlternative } from "@/features/route_planning/types/route";

jest.mock("@/features/route_planning/components/route_map", () => ({
  __esModule: true,
  default: ({
    routes,
    selectedRouteId,
  }: {
    routes: RouteAlternative[];
    selectedRouteId: string;
  }) => (
    <div
      data-testid="route-map"
      data-routes-count={routes.length}
      data-selected-route-id={selectedRouteId}
    />
  ),
}));

// Keep the actual RoutePlanningForm, but replace geocoding
// with simple buttons that provide valid location selections.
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

const origin: LocationSelection = {
  name: "Ibadan",
  latitude: 7.3775,
  longitude: 3.947,
};

const destination: LocationSelection = {
  name: "Lagos",
  latitude: 6.5244,
  longitude: 3.3792,
};

const createFutureDateTime = (): string => {
  const date = new Date();
  date.setDate(date.getDate() + 1);

  const pad = (value: number): string => String(value).padStart(2, "0");

  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  ].join("T");
};

const createRoute = (
  id: string,
  name: string,
  temperature: number
): RouteAlternative => {
  const weather = {
    temperature_f: temperature,
    wind_speed_mph: 10,
    precipitation_probability: 20,
    visibility_miles: 10,
    description: "Clear skies",
  };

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
    risk_summary: {
      low: 4,
      moderate: 2,
      high: 0,
      severe: 0,
      no_travel: 0,
    },
    risk_segments: [
      {
        id: `${id}-segment-1`,
        coordinates: [
          [3.947, 7.3775],
          [3.7, 7.1],
        ],
        risk_level: "LOW",
      },
    ],
    checkpoints: [
      {
        id: `${id}-checkpoint-1`,
        name: `${name} Checkpoint`,
        latitude: 7.1,
        longitude: 3.7,
        eta: "2026-12-09T10:00:00.000Z",
        risk_level: "LOW",
        weather,
        forecasts: [
          {
            forecast_hour: 0,
            estimated_time: "2026-12-09T10:00:00.000Z",
            risk_level: "LOW",
            weather: {
              ...weather,
              description: "Clear skies",
            },
          },
          {
            forecast_hour: 24,
            estimated_time: "2026-12-10T10:00:00.000Z",
            risk_level: "MODERATE",
            weather: {
              ...weather,
              temperature_f: temperature - 5,
              description: "Light rain",
            },
          },
          {
            forecast_hour: 48,
            estimated_time: "2026-12-11T10:00:00.000Z",
            risk_level: "HIGH",
            weather: {
              ...weather,
              temperature_f: temperature - 10,
              description: "Heavy rain",
            },
          },
        ],
      },
    ],
  };
};

const createAnalysisResponse = (): RouteAnalysisResponse => ({
  recommended_route_id: "route-2",
  routes: [
    createRoute("route-1", "Fastest Route", 48),
    createRoute("route-2", "Weather-Safe Route", 46),
    createRoute("route-3", "Alternative Route", 40),
  ],
});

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
        name: "Weather details for Weather-Safe Route Checkpoint",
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
        name: "Weather details for Fastest Route Checkpoint",
      })
    ).toBeInTheDocument();

    expect(mockAnalyzeRoute).toHaveBeenCalledTimes(1);
  });

  it("updates checkpoint weather when another forecast period is selected", async () => {
    mockAnalyzeRoute.mockResolvedValue(createAnalysisResponse());

    renderHome();
    submitValidForm();

    await screen.findByTestId("route-map");

    expect(screen.getByText("46°F")).toBeInTheDocument();
    expect(screen.getByText("Clear skies")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "+24 hours" }));

    expect(screen.getByText("41°F")).toBeInTheDocument();
    expect(screen.getByText("Light rain")).toBeInTheDocument();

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
});
