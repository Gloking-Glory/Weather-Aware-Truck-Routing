import { fireEvent, render, screen } from "@testing-library/react";

import { CheckpointWeatherPanel } from "../checkpoint_weather_panel";

import type {
  CheckpointForecast,
  RiskLevel,
  RouteCheckpoint,
  AssessmentStatus,
  WeatherConditions,
} from "@/features/route_planning/types/weather";

const createWeather = (
  temperature: number,
  rain = 0,
  wind = 12
): WeatherConditions => ({
  sample_time: "2026-12-11T09:00:00.000Z",
  temperature_f: temperature,
  wind_speed_mph: wind,
  rain_inches: rain,
  showers_inches: 0,
  rainfall_inches: rain,
  snowfall_inches: 0,
  precipitation_probability_percent: rain > 0 ? 60 : 20,
  visibility_meters: 16093.44,
  weather_code: 0,
});

const createForecast = (
  overrides: Partial<CheckpointForecast> = {}
): CheckpointForecast => ({
  forecast_hour: 0,
  estimated_time: "invalid-date",
  sample_time: "2026-12-11T09:00:00.000Z",
  risk: {
    wind_risk: "LOW",
    rain_risk: "LOW",
    snow_risk: "LOW",
    overall_risk: "LOW",
    assessment_status: "COMPLETE",
  },
  weather: createWeather(75),
  ...overrides,
});

const mockCheckpoint: RouteCheckpoint = {
  checkpoint_index: 1,
  distance_miles: 10,
  latitude: 7.3775,
  longitude: 3.947,
  estimated_arrival_time: "2026-12-09T10:00:00Z",
  forecast_status: "COMPLETE",
  available_forecast_hours: 3,
  missing_forecast_hours: [],
  weather_sample_time: "2026-12-11T09:00:00.000Z",
  risk_level: "LOW",
  risk_assessment_status: "COMPLETE",
  weather: createWeather(75),
  forecasts: [
    createForecast(),
    createForecast({
      forecast_hour: 24,
      risk: {
        wind_risk: "LOW",
        rain_risk: "MODERATE",
        snow_risk: "LOW",
        overall_risk: "MODERATE",
        assessment_status: "COMPLETE",
      },
      weather: createWeather(82, 0.1, 18),
    }),
    createForecast({
      forecast_hour: 48,
      risk: {
        wind_risk: "HIGH",
        rain_risk: "HIGH",
        snow_risk: "LOW",
        overall_risk: "HIGH",
        assessment_status: "COMPLETE",
      },
      weather: createWeather(85, 0.3, 25),
    }),
  ],
};

describe("CheckpointWeatherPanel", () => {
  const onSelectForecastHour = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the checkpoint identity and weather details", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={0}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(
      screen.getByRole("region", {
        name: /Weather details for Checkpoint 2/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText("Weather conditions")).toBeInTheDocument();

    expect(screen.getByText("Temperature")).toBeInTheDocument();
    expect(screen.getByText("75 °F")).toBeInTheDocument();

    expect(screen.getByText("Wind speed")).toBeInTheDocument();
    expect(screen.getByText("12 mph")).toBeInTheDocument();

    expect(screen.getByText("Precipitation probability")).toBeInTheDocument();
    expect(screen.getByText("20 %")).toBeInTheDocument();

    expect(screen.getByText("Visibility")).toBeInTheDocument();
    expect(screen.getByText("10 miles")).toBeInTheDocument();
  });

  it("displays the selected forecast's weather conditions", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={24}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(screen.getByText("82 °F")).toBeInTheDocument();
    expect(screen.getByText("18 mph")).toBeInTheDocument();
    expect(screen.getByText("60 %")).toBeInTheDocument();

    expect(screen.getByText("Moderate Risk")).toBeInTheDocument();
  });

  it("renders the forecast slider with the expected range", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={24}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    const slider = screen.getByRole("slider", {
      name: "Forecast hour",
    });

    expect(slider).toHaveAttribute("min", "0");
    expect(slider).toHaveAttribute("max", "48");
    expect(slider).toHaveAttribute("step", "1");
    expect(slider).toHaveValue("24");
  });

  it("calls the forecast selection callback when the slider changes", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={0}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    fireEvent.change(
      screen.getByRole("slider", { name: "Forecast hour" }),
      { target: { value: "24" } }
    );

    expect(onSelectForecastHour).toHaveBeenCalledWith(24);
  });

  it("displays the selected forecast hour", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={24}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(screen.getByText("+24 hours")).toBeInTheDocument();
  });

  it("shows unavailable data when the selected forecast hour is missing", () => {
    render(
      <CheckpointWeatherPanel
        checkpoint={mockCheckpoint}
        selectedForecastHour={12}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(screen.getByText("Risk unavailable")).toBeInTheDocument();
    expect(
      screen.getByText("No data for this forecast hour")
    ).toBeInTheDocument();

    expect(
      screen.getAllByText(
        "Weather data is unavailable for this forecast."
      )
    ).toHaveLength(2);

    expect(screen.queryByText("75 °F")).not.toBeInTheDocument();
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
          createForecast({
            risk: {
              wind_risk: risk,
              rain_risk: risk,
              snow_risk: risk,
              overall_risk: risk,
              assessment_status: "COMPLETE" as AssessmentStatus,
            },
          }),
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

  it("keeps the panel visible when the checkpoint has no forecasts", () => {
    const checkpoint: RouteCheckpoint = {
      ...mockCheckpoint,
      forecasts: [],
    };

    render(
      <CheckpointWeatherPanel
        checkpoint={checkpoint}
        selectedForecastHour={0}
        onSelectForecastHour={onSelectForecastHour}
      />
    );

    expect(
      screen.getByRole("region", {
        name: /Weather details for checkpoint 2/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText("Risk unavailable")).toBeInTheDocument();
  });
});
