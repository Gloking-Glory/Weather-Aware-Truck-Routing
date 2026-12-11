import { fireEvent, render, screen, within } from "@testing-library/react";

import { RouteList } from "../route_list";

import type { RouteAlternative, RouteAnalysisResponse, } from "@/features/route_planning/types/route";

const createRoute = (
  overrides: Partial<RouteAlternative> = {}
): RouteAlternative => ({
  id: "route-1",
  name: "Fastest Route",
  distance_miles: 120,
  duration_minutes: 150,
  geometry: {
    type: "LineString",
    coordinates: [
      [3.947, 7.3775],
      [3.5, 7.8],
    ],
  },
  risk_summary_miles: {
    low_miles: 5,
    moderate_miles: 2,
    high_miles: 1,
    severe_miles: 0,
    no_travel_miles: 0,
    partially_assessed_miles: 0,
    unavailable_miles: 0,
    average_risk_score: 1.5,
    assessment_status: "COMPLETE",
  },
  risk_segments: [],
  checkpoints: [],
  ...overrides,
});

const mockAnalysis: RouteAnalysisResponse = {
  analysis_status: "RECOMMENDED",
  recommended_route_id: "route-2",
  weather_provider_status: "AVAILABLE",
  routes: [
    createRoute(),
    createRoute({
      id: "route-2",
      name: "Weather-Safe Route",
      distance_miles: 135,
      duration_minutes: 180,
    }),
    createRoute({
      id: "route-3",
      name: "Alternative Route",
      distance_miles: 145,
      duration_minutes: 210,
    }),
  ],
};

describe("RouteList", () => {
  const onSelectRoute = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the route list heading and description", () => {
    render(
      <RouteList
        analysis={mockAnalysis}
        selectedRouteId="route-1"
        onSelectRoute={onSelectRoute}
      />
    );

    expect(
      screen.getByRole("region", { name: "Alternative routes" })
    ).toBeInTheDocument();

    expect(screen.getByText("Alternative routes")).toBeInTheDocument();

    expect(
      screen.getByText(
        "Compare available routes and their weather risk."
      )
    ).toBeInTheDocument();
  });

  it("renders every route returned by the analysis", () => {
    render(
      <RouteList
        analysis={mockAnalysis}
        selectedRouteId="route-1"
        onSelectRoute={onSelectRoute}
      />
    );

    expect(
      screen.getByRole("button", { name: /Fastest Route/ })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Weather-Safe Route/ })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Alternative Route/ })
    ).toBeInTheDocument();

    expect(screen.getAllByRole("button")).toHaveLength(3);
  });

  it("marks only the recommended route as recommended", () => {
    render(
      <RouteList
        analysis={mockAnalysis}
        selectedRouteId="route-1"
        onSelectRoute={onSelectRoute}
      />
    );

    const recommendedCard = screen.getByRole("button", {
      name: /Weather-Safe Route/,
    });

    const otherCard = screen.getByRole("button", {
      name: /Fastest Route/,
    });

    expect(
      within(recommendedCard).getByText("Recommended")
    ).toBeInTheDocument();

    expect(
      within(otherCard).queryByText("Recommended")
    ).not.toBeInTheDocument();
  });

  it("marks only the selected route as selected", () => {
    render(
      <RouteList
        analysis={mockAnalysis}
        selectedRouteId="route-3"
        onSelectRoute={onSelectRoute}
      />
    );

    const selectedCard = screen.getByRole("button", {
      name: /Alternative Route/,
    });

    const otherCard = screen.getByRole("button", {
      name: /Fastest Route/,
    });

    expect(selectedCard).toHaveAttribute("aria-pressed", "true");
    expect(otherCard).toHaveAttribute("aria-pressed", "false");

    expect(
      within(selectedCard).getByText("Selected")
    ).toBeInTheDocument();

    expect(
      within(otherCard).queryByText("Selected")
    ).not.toBeInTheDocument();
  });

  it("calls the selection callback with the correct route ID", () => {
    render(
      <RouteList
        analysis={mockAnalysis}
        selectedRouteId="route-1"
        onSelectRoute={onSelectRoute}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Weather-Safe Route/ })
    );

    expect(onSelectRoute).toHaveBeenCalledTimes(1);
    expect(onSelectRoute).toHaveBeenCalledWith("route-2");
  });

  it("renders an empty route list when no routes are returned", () => {
    const emptyAnalysis: RouteAnalysisResponse = {
      analysis_status: "INSUFFICIENT_DATA",
      recommended_route_id: null,
      weather_provider_status: "AVAILABLE",
      routes: [],
    };

    render(
      <RouteList
        analysis={emptyAnalysis}
        selectedRouteId={null}
        onSelectRoute={onSelectRoute}
      />
    );

    expect(
      screen.getByRole("region", { name: "Alternative routes" })
    ).toBeInTheDocument();

    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it.each(["NO_SAFE_ROUTE", "INSUFFICIENT_DATA"] as const)(
    "does not mark any route as recommended for %s",
    (analysisStatus) => {
      const analysisWithoutRecommendation: RouteAnalysisResponse = {
        ...mockAnalysis,
        analysis_status: analysisStatus,
        recommended_route_id: null,
      };

      render(
        <RouteList
          analysis={analysisWithoutRecommendation}
          selectedRouteId="route-2"
          onSelectRoute={onSelectRoute}
        />
      );

      const selectedCard = screen.getByRole("button", {
        name: /Weather-Safe Route/,
      });

      expect(selectedCard).toHaveAttribute("aria-pressed", "true");

      expect(
        within(selectedCard).getByText("Selected")
      ).toBeInTheDocument();

      expect(screen.queryByText("Recommended")).not.toBeInTheDocument();
    }
  );
});
