import type { ReactNode } from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import { useMap } from "react-leaflet";
import L from "leaflet";

import LeafletRouteMap from "../leaflet_route_map";

import type { RouteAlternative } from "@/features/route_planning/types/route";
import type { LocationSelection } from "@/features/route_planning/types/location";

jest.mock("react-leaflet", () => ({
  MapContainer: ({
    children,
    center,
  }: {
    children: ReactNode;
    center: [number, number];
  }) => (
    <div
      data-testid="map-container"
      data-center={JSON.stringify(center)}
    >
      {children}
    </div>
  ),

  TileLayer: ({ url, attribution, }: { url: string; attribution: string; }) => (
    <div
      data-testid="tile-layer"
      data-url={url}
      data-attribution={attribution}
    />
  ),

  Polyline: ({
    positions,
    pathOptions,
  }: {
    positions: [number, number][];
    pathOptions: Record<string, string | number>;
  }) => (
    <div
      data-testid="polyline"
      data-positions={JSON.stringify(positions)}
      data-path-options={JSON.stringify(pathOptions)}
    />
  ),

  Marker: ({
    children,
    position,
    opacity,
    eventHandlers,
    icon,
  }: {
    children: ReactNode;
    position: [number, number];
    opacity?: number;
    eventHandlers?: {
      click?: () => void;
    };
    icon?: {
      html?: string;
    };
  }) => (
    <div
      data-testid="marker"
      data-position={JSON.stringify(position)}
      data-opacity={opacity}
      data-icon-html={icon?.html}
      role={eventHandlers?.click ? "button" : undefined}
      onClick={eventHandlers?.click}
    >
      {children}
    </div>
  ),

  Popup: ({ children }: { children: ReactNode }) => (
    <div data-testid="popup">{children}</div>
  ),

  useMap: jest.fn(),
}));

jest.mock("leaflet", () => ({
  __esModule: true,
  default: {
    divIcon: jest.fn((options) => options),
    latLngBounds: jest.fn(() => "mock-bounds"),
  },
}));

const mockMap = {
  fitBounds: jest.fn(),
};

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

const createRoute = (
  id: string,
  name: string,
  riskLevel: "LOW" | "MODERATE"
): RouteAlternative => ({
  id,
  name,
  distance_miles: 120,
  duration_minutes: 150,
  geometry: {
    type: "LineString",
    coordinates: [
      [3.947, 7.3775],
      [3.7, 7.1],
      [3.3792, 6.5244],
    ],
  },
  risk_summary_miles: {
    low_miles: 5,
    moderate_miles: 2,
    high_miles: 0,
    severe_miles: 0,
    no_travel_miles: 0,
    partially_assessed_miles: 0,
    unavailable_miles: 0,
    average_risk_score: 1.5,
    assessment_status: "COMPLETE",
  },
  risk_segments: [
    {
      id: `${id}-segment-1`,
      start_checkpoint_index: 0,
      end_checkpoint_index: 1,
      start_distance_miles: 0,
      end_distance_miles: 30,
      distance_miles: 30,
      geometry: {
        type: "LineString",
        coordinates: [
          [3.947, 7.3775],
          [3.7, 7.1],
        ],
      },
      risk_level: riskLevel,
      assessment_status: "COMPLETE",
      forecasts: [
        {
          forecast_hour: 6,
          estimated_time: "2026-12-09T10:00:00Z",
          sample_time: "2026-12-09T10:00:00Z",
          risk_level: riskLevel,
          assessment_status: "COMPLETE",
        },
        {
          forecast_hour: 12,
          estimated_time: "2026-12-09T16:00:00Z",
          sample_time: "2026-12-09T16:00:00Z",
          risk_level: id === "route-1" ? "HIGH" : "LOW",
          assessment_status: "COMPLETE",
        },
      ],
    },
  ],
  checkpoints: [
    {
      checkpoint_index: 1,
      distance_miles: 30,
      latitude: 7.1,
      longitude: 3.7,
      estimated_arrival_time: "2026-12-09T10:00:00Z",
      forecast_status: "COMPLETE",
      available_forecast_hours: 3,
      missing_forecast_hours: [],
      weather_sample_time: "2026-12-09T10:00:00Z",
      risk_level: riskLevel,
      risk_assessment_status: "COMPLETE",
      weather: {
        sample_time: "2026-12-09T10:00:00Z",
        temperature_f: 75,
        wind_speed_mph: 12,
        rain_inches: 0,
        showers_inches: 0,
        rainfall_inches: 0,
        snowfall_inches: 0,
        precipitation_probability_percent: 20,
        visibility_meters: 16093.44,
        weather_code: 0,
      },
      forecasts: [
        {
          forecast_hour: 6,
          estimated_time: "2026-12-09T10:00:00Z",
          sample_time: "2026-12-09T10:00:00Z",
          weather: {
            sample_time: "2026-12-09T10:00:00Z",
            temperature_f: 75,
            wind_speed_mph: 12,
            rain_inches: 0,
            showers_inches: 0,
            rainfall_inches: 0,
            snowfall_inches: 0,
            precipitation_probability_percent: 20,
            visibility_meters: 16093.44,
            weather_code: 0,
          },
          risk: {
            wind_risk: riskLevel,
            rain_risk: riskLevel,
            snow_risk: riskLevel,
            overall_risk: riskLevel,
            assessment_status: "COMPLETE",
          },
        },
        {
          forecast_hour: 12,
          estimated_time: "2026-12-09T16:00:00Z",
          sample_time: "2026-12-09T16:00:00Z",
          weather: null,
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
});

const mockRoutes: RouteAlternative[] = [
  createRoute("route-1", "Fastest Route", "LOW"),
  createRoute("route-2", "Weather-Safe Route", "MODERATE"),
];

const mockOnSelectCheckpoint = jest.fn();

describe("LeafletRouteMap", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    jest.mocked(useMap).mockReturnValue(
      mockMap as unknown as ReturnType<typeof useMap>
    );
  });

  const renderMap = (
    selectedRouteId = "route-2",
    routes = mockRoutes,
    selectedCheckpointIndex: number | null = 1,
    selectedForecastHour = 6
  ) =>
    render(
      <LeafletRouteMap
        routes={routes}
        selectedRouteId={selectedRouteId}
        selectedCheckpointIndex={selectedCheckpointIndex}
        onSelectCheckpoint={mockOnSelectCheckpoint}
        origin={origin}
        destination={destination}
        selectedForecastHour={selectedForecastHour}
      />
    );

  it("renders the map container with Open-Meteo and OpenStreetMap attribution", () => {
    renderMap();

    expect(screen.getByTestId("map-container")).toBeInTheDocument();

    expect(screen.getByTestId("map-container")).toHaveAttribute(
      "data-center",
      JSON.stringify([origin.latitude, origin.longitude])
    );

    const tileLayer = screen.getByTestId("tile-layer");

    expect(tileLayer).toHaveAttribute(
      "data-attribution",
      expect.stringContaining("Open-Meteo")
    );

    expect(tileLayer).toHaveAttribute(
      "data-attribution",
      expect.stringContaining("OpenStreetMap")
    );
  });

  it("renders the origin and destination markers", () => {
    renderMap();

    expect(screen.getByText("Origin: Ibadan")).toBeInTheDocument();
    expect(screen.getByText("Destination: Lagos")).toBeInTheDocument();

    expect(screen.getAllByTestId("marker")).toHaveLength(4);
  });

  it("renders route segments using the correct risk colours", () => {
    renderMap();

    const polylines = screen.getAllByTestId("polyline");

    expect(polylines).toHaveLength(2);

    expect(polylines[0]).toHaveAttribute(
      "data-path-options",
      JSON.stringify({
        color: "#16a34a",
        weight: 4,
        opacity: 0.3,
      })
    );

    expect(polylines[1]).toHaveAttribute(
      "data-path-options",
      JSON.stringify({
        color: "#eab308",
        weight: 7,
        opacity: 0.95,
      })
    );
  });

  it("renders checkpoint markers and their weather measurements", () => {
    renderMap();

    expect(screen.getAllByText("Weather-Safe Route")).toHaveLength(1);
    expect(screen.getAllByText(/Checkpoint\s+2/).length).toBeGreaterThan(0);

    expect(screen.getAllByText(/Risk:\s*MODERATE/)).toHaveLength(1);
    expect(screen.getAllByText(/Temperature:\s*75°F/)).toHaveLength(2);
    expect(screen.getAllByText(/Wind:\s*12 mph/)).toHaveLength(2);
    expect(screen.getAllByText(/Precipitation probability:\s*20%/)).toHaveLength(2);
  });

  it("highlights the selected route and dims the other routes", () => {
    renderMap("route-2");

    const markers = screen.getAllByTestId("marker");

    expect(markers[0]).toHaveAttribute("data-opacity", "0.45");
    expect(markers[1]).toHaveAttribute("data-opacity", "1");
  });

  it("fits the map to the selected route coordinates", () => {
    renderMap("route-2");

    expect(jest.mocked(L.latLngBounds)).toHaveBeenCalledWith([
      [7.3775, 3.947],
      [7.1, 3.7],
      [6.5244, 3.3792],
    ]);

    expect(mockMap.fitBounds).toHaveBeenCalledWith("mock-bounds", {
      padding: [40, 40],
      maxZoom: 10,
    });
  });

  it("falls back to the first route when the selected route ID is unavailable", () => {
    renderMap("unknown-route");

    expect(jest.mocked(L.latLngBounds)).toHaveBeenCalledWith([
      [7.3775, 3.947],
      [7.1, 3.7],
      [6.5244, 3.3792],
    ]);
  });

  it("renders nothing when no routes are available", () => {
    const { container } = renderMap("route-1", []);

    expect(container.firstChild).toBeNull();
    expect(mockMap.fitBounds).not.toHaveBeenCalled();
  });

  it("selects a checkpoint when its marker on the selected route is clicked", () => {
    renderMap();

    const markers = screen.getAllByTestId("marker");

    // Marker order: route-1 checkpoint, route-2 checkpoint,
    // origin, destination.
    fireEvent.click(markers[1]);

    expect(mockOnSelectCheckpoint).toHaveBeenCalledWith(1);
  });

  it("does not select checkpoints belonging to an unselected route", () => {
    renderMap();

    const markers = screen.getAllByTestId("marker");

    fireEvent.click(markers[0]);

    expect(mockOnSelectCheckpoint).not.toHaveBeenCalled();
  });

  it("uses the selected forecast hour to determine route segment colours", () => {
    const { rerender } = render(
      <LeafletRouteMap
        routes={mockRoutes}
        selectedRouteId="route-2"
        selectedCheckpointIndex={1}
        selectedForecastHour={6}
        onSelectCheckpoint={mockOnSelectCheckpoint}
        origin={origin}
        destination={destination}
      />
    );

    const getSelectedRouteColour = () =>
      JSON.parse(
        screen.getAllByTestId("polyline")[1].getAttribute("data-path-options")!
      ).color;

    expect(getSelectedRouteColour()).toBe("#eab308");

    rerender(
      <LeafletRouteMap
        routes={mockRoutes}
        selectedRouteId="route-2"
        selectedCheckpointIndex={1}
        selectedForecastHour={12}
        onSelectCheckpoint={mockOnSelectCheckpoint}
        origin={origin}
        destination={destination}
      />
    );

    expect(getSelectedRouteColour()).toBe("#16a34a");
  });

  it("uses the neutral colour when the selected segment forecast is missing", () => {
    const routesWithoutSelectedForecast = mockRoutes.map((route) => ({
      ...route,
      risk_segments: route.risk_segments.map((segment) => ({
        ...segment,
        forecasts: segment.forecasts.filter(
          (forecast) => forecast.forecast_hour !== 12
        ),
      })),
    }));

    renderMap("route-2", routesWithoutSelectedForecast, 1, 12);

    const polylines = screen.getAllByTestId("polyline");

    expect(
      JSON.parse(polylines[1].getAttribute("data-path-options")!).color
    ).toBe("#64748b");
  });

  it("uses the selected forecast risk for checkpoint marker colours", () => {
    const { rerender } = render(
      <LeafletRouteMap
        routes={mockRoutes}
        selectedRouteId="route-2"
        selectedCheckpointIndex={1}
        selectedForecastHour={6}
        onSelectCheckpoint={mockOnSelectCheckpoint}
        origin={origin}
        destination={destination}
      />
    );

    const getSelectedCheckpointIcon = () =>
      screen.getAllByTestId("marker")[1].getAttribute("data-icon-html");

    expect(getSelectedCheckpointIcon()).toContain("background: #eab308");

    rerender(
      <LeafletRouteMap
        routes={mockRoutes}
        selectedRouteId="route-2"
        selectedCheckpointIndex={1}
        selectedForecastHour={12}
        onSelectCheckpoint={mockOnSelectCheckpoint}
        origin={origin}
        destination={destination}
      />
    );

    expect(getSelectedCheckpointIcon()).toContain("background: #16a34a");
  });

  it("uses the neutral colour when the selected checkpoint forecast is missing", () => {
    const routesWithoutSelectedForecast = mockRoutes.map((route) => ({
      ...route,
      checkpoints: route.checkpoints.map((checkpoint) => ({
        ...checkpoint,
        forecasts: checkpoint.forecasts.filter(
          (forecast) => forecast.forecast_hour !== 12
        ),
      })),
    }));

    renderMap("route-2", routesWithoutSelectedForecast, 1, 12);

    expect(
      screen
        .getAllByTestId("marker")[1]
        .getAttribute("data-icon-html")
    ).toContain("background: #64748b");
  });
});
