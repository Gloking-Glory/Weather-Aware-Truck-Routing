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
    ],
  },
  risk_summary: {
    low: 5,
    moderate: 3,
    high: 2,
    severe: 0,
    no_travel: 0,
  },
  risk_segments: [
    {
      id: "segment-1",
      coordinates: [
        [-1.5, 7.3],
        [-1.2, 7.5],
      ],
      risk_level: "LOW",
    },
    {
      id: "segment-2",
      coordinates: [
        [-1.2, 7.5],
        [-1.0, 7.7],
      ],
      risk_level: "MODERATE",
    },
  ],
  checkpoints: [
    {
      id: "checkpoint-1",
      name: "Checkpoint One",
      latitude: 7.3,
      longitude: 3.9,
      eta: "2026-12-09T10:00:00Z",
      risk_level: "LOW",
      weather: {
        temperature_f: 75,
        wind_speed_mph: 12,
        precipitation_probability: 20,
        visibility_miles: 10,
        description: "Clear skies",
      },
      forecasts: [],
    },
    {
      id: "checkpoint-2",
      name: "Checkpoint Two",
      latitude: 7.5,
      longitude: 4.1,
      eta: "2026-12-09T11:00:00Z",
      risk_level: "MODERATE",
      weather: {
        temperature_f: 80,
        wind_speed_mph: 18,
        precipitation_probability: 50,
        visibility_miles: 7,
        description: "Light rain",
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

    expect(screen.getByText("LOW: 5")).toBeInTheDocument();
    expect(screen.getByText("MODERATE: 3")).toBeInTheDocument();
    expect(screen.getByText("HIGH: 2")).toBeInTheDocument();
  });

  it("does not display risk levels with zero counts", () => {
    render(
      <RouteCard
        route={mockRoute}
        isRecommended={false}
        isSelected={false}
        onSelect={onSelect}
      />
    );

    expect(screen.queryByText("SEVERE: 0")).not.toBeInTheDocument();
    expect(screen.queryByText("NO TRAVEL: 0")).not.toBeInTheDocument();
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
