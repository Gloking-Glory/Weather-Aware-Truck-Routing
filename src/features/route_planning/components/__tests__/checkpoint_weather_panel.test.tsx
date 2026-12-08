
import { fireEvent, render, screen } from "@testing-library/react";

import { CheckpointWeatherPanel } from "../checkpoint_weather_panel";

import type {
  CheckpointForecast,
  RiskLevel,
  RouteCheckpoint,
} from "@/features/route_planning/types/weather";

const createForecast = (
  overrides: Partial<CheckpointForecast> = {}
): CheckpointForecast => ({
  forecast_hour: 0,
  estimated_time: "invalid-date",
  risk_level: "LOW",
  weather: {
    temperature_f: 75,
    wind_speed_mph: 12,
    precipitation_probability: 20,
    visibility_miles: 10,
    description: "Clear skies",
  },
  ...overrides,
});

const mockCheckpoint: RouteCheckpoint = {
  id: "checkpoint-1",
  name: "Ibadan Checkpoint",
  latitude: 7.3775,
  longitude: 3.947,
  eta: "2026-12-09T10:00:00Z",
  risk_level: "LOW",
  weather: {
    temperature_f: 75,
    wind_speed_mph: 12,
    precipitation_probability: 20,
    visibility_miles: 10,
    description: "Clear skies",
  },
  forecasts: [
    createForecast(),
    createForecast({
      forecast_hour: 24,
      estimated_time: "invalid-date",
      risk_level: "MODERATE",
      weather: {
        temperature_f: 82,
        wind_speed_mph: 18,
        precipitation_probability: 60,
        visibility_miles: 7,
        description: "Light rain expected",
      },
    }),
    createForecast({
      forecast_hour: 48,
      estimated_time: "invalid-date",
      risk_level: "HIGH",
      weather: {
        temperature_f: 85,
        wind_speed_mph: 25,
        precipitation_probability: 80,
        visibility_miles: 4,
        description: "Heavy rainfall expected",
      },
    }),
  ],
};

describe("CheckpointWeatherPanel", () => {
  const onSelectForecastHour = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the checkpoint name and weather details", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={0}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(
      screen.getByRole("region", {
        name: "Weather details for Ibadan Checkpoint",
      })
    ).toBeInTheDocument();

    expect(screen.getByText("Weather conditions")).toBeInTheDocument();

    expect(screen.getByText("Temperature")).toBeInTheDocument();
    expect(screen.getByText("75°F")).toBeInTheDocument();

    expect(screen.getByText("Wind speed")).toBeInTheDocument();
    expect(screen.getByText("12 mph")).toBeInTheDocument();

    expect(screen.getByText("Precipitation")).toBeInTheDocument();
    expect(screen.getByText("20%")).toBeInTheDocument();

    expect(screen.getByText("Visibility")).toBeInTheDocument();
    expect(screen.getByText("10 miles")).toBeInTheDocument();

    expect(screen.getByText("Clear skies")).toBeInTheDocument();
  });

  it("displays the selected forecast's weather conditions", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={24}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(screen.getByText("82°F")).toBeInTheDocument();
    expect(screen.getByText("18 mph")).toBeInTheDocument();
    expect(screen.getByText("60%")).toBeInTheDocument();
    expect(screen.getByText("7 miles")).toBeInTheDocument();

    expect(
      screen.getByText("Light rain expected")
    ).toBeInTheDocument();

    expect(screen.getByText("Moderate Risk")).toBeInTheDocument();
  });

  it("renders all available forecast periods", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={0}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(
      screen.getByRole("button", { name: "Arrival" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "+24 hours" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "+48 hours" })
    ).toBeInTheDocument();
  });

  it("marks the selected forecast period as active", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={24}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(
      screen.getByRole("button", { name: "+24 hours" })
    ).toHaveAttribute("aria-pressed", "true");

    expect(
      screen.getByRole("button", { name: "Arrival" })
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("calls the forecast selection callback with the selected hour", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={0}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: "+24 hours" })
    );

    expect(onSelectForecastHour).toHaveBeenCalledTimes(1);
    expect(onSelectForecastHour).toHaveBeenCalledWith(24);
  });

  it("falls back to the first forecast when the selected hour is unavailable", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={72}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(screen.getByText("75°F")).toBeInTheDocument();
    expect(screen.getByText("Clear skies")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Arrival" })
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("displays the appropriate label for every risk level", () => {
    const riskCases: {
      risk: RiskLevel;
      label: string;
    }[] = [
      { risk: "LOW", label: "Low Risk" },
      { risk: "MODERATE", label: "Moderate Risk" },
      { risk: "HIGH", label: "High Risk" },
      { risk: "SEVERE", label: "Severe Risk" },
      { risk: "NO_TRAVEL", label: "No Travel" },
    ];

    for (const { risk, label } of riskCases) {
      const checkpoint: RouteCheckpoint = {
        ...mockCheckpoint,
        forecasts: [
          createForecast({ risk_level: risk }),
        ],
      };

      const { unmount } = render(
        <CheckpointWeatherPanel
          checkpoint={checkpoint}
          selectedForecastHour={0}
          onSelectForecastHour={onSelectForecastHour}
        />
      );

      expect(screen.getByText(label)).toBeInTheDocument();

      unmount();
    }
  });

  it("displays a fallback when the forecast time is invalid", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={0}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(
      screen.getByText(/Estimated forecast time:/).parentElement
    ).toHaveTextContent("Time unavailable");
  });

  it("renders nothing when the checkpoint has no forecasts", () => {
    const checkpoint: RouteCheckpoint = {
      ...mockCheckpoint,
      forecasts: [],
    };

    const { container } = render(
      <CheckpointWeatherPanel
        checkpoint={checkpoint}
        selectedForecastHour={0}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(container.firstChild).toBeNull();
  });
});