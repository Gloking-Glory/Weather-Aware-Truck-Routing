import { fireEvent, render, screen } from "@testing-library/react";

import { RouteCard } from "../route_card";

import type { RouteAlternative } from "@/features/route_planning/types/route";

const mockRoute: RouteAlternative = {
  id: "route-1",
  name: "Weather-Safe Route",
  distance_miles: 245.5,
  duration_minutes: 185,
  geometry: {
    type: "LineString",
    coordinates: [
      [-1.5, 7.3],
      [-1.2, 7.5],
      [-1.0, 7.7],
    ],
  },
  risk_summary_miles: {
    low_miles: 5,
    moderate_miles: 3,
    high_miles: 2,
    severe_miles: 0,
    no_travel_miles: 0,
    partially_assessed_miles: 0,
    unavailable_miles: 0,
    average_risk_score: 1.5,
    assessment_status: "COMPLETE",
  },
  risk_segments: [
    {
      id: "segment-1",
      start_checkpoint_index: 0,
      end_checkpoint_index: 1,
      start_distance_miles: 0,
      end_distance_miles: 120,
      distance_miles: 120,
      geometry: {
        type: "LineString",
        coordinates: [
          [-1.5, 7.3],
          [-1.2, 7.5],
        ],
      },
      risk_level: "LOW",
      assessment_status: "COMPLETE",
      forecasts: [],
    },
    {
      id: "segment-2",
      start_checkpoint_index: 1,
      end_checkpoint_index: 2,
      start_distance_miles: 120,
      end_distance_miles: 245.5,
      distance_miles: 125.5,
      geometry: {
        type: "LineString",
        coordinates: [
          [-1.2, 7.5],
          [-1.0, 7.7],
        ],
      },
      risk_level: "MODERATE",
      assessment_status: "COMPLETE",
      forecasts: [],
    },
  ],
  checkpoints: [
    {
      checkpoint_index: 1,
      distance_miles: 120,
      latitude: 7.3,
      longitude: 3.9,
      estimated_arrival_time: "2026-12-09T10:00:00Z",
      forecast_status: "COMPLETE",
      available_forecast_hours: 3,
      missing_forecast_hours: [],
      weather_sample_time: "2026-12-09T10:00:00Z",
      risk_level: "LOW",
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
      forecasts: [],
    },
    {
      checkpoint_index: 2,
      distance_miles: 245.5,
      latitude: 7.5,
      longitude: 4.1,
      estimated_arrival_time: "2026-12-09T11:00:00Z",
      forecast_status: "COMPLETE",
      available_forecast_hours: 3,
      missing_forecast_hours: [],
      weather_sample_time: "2026-12-09T11:00:00Z",
      risk_level: "MODERATE",
      risk_assessment_status: "COMPLETE",
      weather: {
        sample_time: "2026-12-09T11:00:00Z",
        temperature_f: 80,
        wind_speed_mph: 18,
        rain_inches: 0.1,
        showers_inches: 0,
        rainfall_inches: 0.1,
        snowfall_inches: 0,
        precipitation_probability_percent: 50,
        visibility_meters: 11265.408,
        weather_code: 0,
      },
      forecasts: [],
    },
  ],
};

describe("RouteCard", () => {
  const onSelect = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the route name and ID", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={false}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    expect(screen.getByText("Weather-Safe Route")).toBeInTheDocument();
    expect(screen.getByText("route-1")).toBeInTheDocument();
  });

  it("displays the route distance", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={false}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    expect(screen.getByText("245.5 mi")).toBeInTheDocument();
  });

  it("formats duration in minutes when less than one hour", () => {
    const route = {
      ...mockRoute,
      duration_minutes: 45,
    };

    render(
      <RouteCard
        route={route}
        isRecommended={false}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    expect(screen.getByText("45 min")).toBeInTheDocument();
  });

  it("formats duration in hours when there are no remaining minutes", () => {
    const route = {
      ...mockRoute,
      duration_minutes: 180,
    };

    render(
      <RouteCard
        route={route}
        isRecommended={false}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    expect(screen.getByText("3 hr")).toBeInTheDocument();
  });

  it("formats duration in hours and remaining minutes", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={false}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    expect(screen.getByText("3 hr 5 min")).toBeInTheDocument();
  });

  it("displays the recommended indicator when the route is recommended", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={true}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    expect(screen.getByText("Recommended")).toBeInTheDocument();
    expect(screen.queryByText("Selected")).not.toBeInTheDocument();
  });

  it("displays the selected indicator when the route is selected", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={false}
        isSelected={true}
        onSelect={onSelect}
      />
    );

    expect(screen.getByText("Selected")).toBeInTheDocument();
    expect(screen.queryByText("Recommended")).not.toBeInTheDocument();
  });

  it("can display recommended and selected indicators independently", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={true}
        isSelected={true}
        onSelect={onSelect}
      />
    );

    expect(screen.getByText("Recommended")).toBeInTheDocument();
    expect(screen.getByText("Selected")).toBeInTheDocument();
  });

  it("displays risk counts that are greater than zero", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={false}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    expect(screen.getByText(/LOW\s*:\s*5 mi/)).toBeInTheDocument();
    expect(screen.getByText(/MODERATE\s*:\s*3 mi/)).toBeInTheDocument();
    expect(screen.getByText(/HIGH\s*:\s*2 mi/)).toBeInTheDocument();
  });

  it("does not display risk levels with zero distances", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={false}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    expect(screen.queryByText(/SEVERE\s*:\s*0 mi/)).not.toBeInTheDocument();
    expect(screen.queryByText(/NO TRAVEL\s*:\s*0 mi/)).not.toBeInTheDocument();
  });

  it("displays the number of weather checkpoints and route segments", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={false}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    expect(screen.getByText("2 weather checkpoints")).toBeInTheDocument();
    expect(screen.getByText("2 route segments")).toBeInTheDocument();
  });

  it("marks the button as pressed when the route is selected", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={false}
        isSelected={true}
        onSelect={onSelect}
      />
    );

    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });

  it("marks the button as not pressed when the route is not selected", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={false}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
  });

  it("calls onSelect with the route ID when clicked", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={false}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    fireEvent.click(screen.getByRole("button"));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("route-1");
  });
});
