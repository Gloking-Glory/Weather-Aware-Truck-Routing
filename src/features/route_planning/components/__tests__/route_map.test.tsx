import { render, screen } from "@testing-library/react";

import RouteMap from "../route_map";

import type { RouteAlternative } from "@/features/route_planning/types/route";
import type { LocationSelection } from "@/features/route_planning/types/location";

jest.mock("next/dynamic", () => ({
  __esModule: true,
  default: jest.fn((_loader: unknown, options: unknown) => {
    function MockDynamicComponent(props: Record<string, unknown>) {
      const dynamicOptions = options as {
        ssr?: boolean;
        loading?: unknown;
      };

      return (
        <div
          data-testid="dynamic-map"
          data-routes-count={
            Array.isArray(props.routes) ? props.routes.length : 0
          }
          data-selected-route-id={String(props.selectedRouteId ?? "")}
          data-origin={JSON.stringify(props.origin)}
          data-destination={JSON.stringify(props.destination)}
          data-ssr={String(dynamicOptions.ssr)}
          data-selected-forecast-hour={String(props.selectedForecastHour ?? "")}
          data-has-loading={String(
            typeof dynamicOptions.loading === "function"
          )}
          data-selected-checkpoint-index={String(
            props.selectedCheckpointIndex ?? ""
          )}
          data-has-checkpoint-handler={String(
            typeof props.onSelectCheckpoint === "function"
          )}
        />
      );
    }

    return MockDynamicComponent;
  }),
}));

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

const mockRoutes: RouteAlternative[] = [];

const renderRouteMap = () =>
  render(
    <RouteMap
      routes={mockRoutes}
      selectedRouteId="route-1"
      selectedCheckpointIndex={1}
      onSelectCheckpoint={jest.fn()}
      origin={origin}
      destination={destination}
      selectedForecastHour={6}
    />
  );

describe("RouteMap", () => {
  it("renders the map container with the expected dimensions and styling", () => {
    const { container } = renderRouteMap();

    const mapWrapper = container.firstChild;

    expect(mapWrapper).toHaveClass(
      "h-[300px]",
      "w-full",
      "overflow-hidden",
      "rounded-xl",
      "border",
      "border-slate-200",
      "sm:h-[320px]"
    );
  });

  it("renders the dynamically loaded map component", () => {
    renderRouteMap();

    expect(screen.getByTestId("dynamic-map")).toBeInTheDocument();
  });

  it("passes all required props to the dynamically loaded map", () => {
    renderRouteMap();

    const dynamicMap = screen.getByTestId("dynamic-map");

    expect(dynamicMap).toHaveAttribute("data-routes-count", "0");

    expect(dynamicMap).toHaveAttribute(
      "data-selected-route-id",
      "route-1"
    );

    expect(dynamicMap).toHaveAttribute(
      "data-origin",
      JSON.stringify(origin)
    );

    expect(dynamicMap).toHaveAttribute(
      "data-destination",
      JSON.stringify(destination)
    );

    expect(dynamicMap).toHaveAttribute(
      "data-selected-checkpoint-index",
      "1"
    );

    expect(dynamicMap).toHaveAttribute(
      "data-has-checkpoint-handler",
      "true"
    );

    expect(dynamicMap).toHaveAttribute(
      "data-selected-forecast-hour",
      "6"
    );
  });

  it("disables server-side rendering and configures a loading fallback", () => {
    renderRouteMap();

    const dynamicMap = screen.getByTestId("dynamic-map");

    expect(dynamicMap).toHaveAttribute("data-ssr", "false");
    expect(dynamicMap).toHaveAttribute("data-has-loading", "true");
  });
});
