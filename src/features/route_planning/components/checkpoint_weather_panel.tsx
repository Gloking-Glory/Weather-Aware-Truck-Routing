import { ForecastSelector } from "./forecast_selector";
import { CheckpointWeatherPanelProps } from "./types/props_types";
import { WeatherMetric } from "./weather_metric";
import type { RiskLevel } from "@/features/route_planning/types/weather";

const RISK_STYLES: Record<
  RiskLevel,
  { label: string; className: string }
> = {
  LOW: {
    label: "Low Risk",
    className: "bg-green-100 text-green-800",
  },
  MODERATE: {
    label: "Moderate Risk",
    className: "bg-yellow-100 text-yellow-800",
  },
  HIGH: {
    label: "High Risk",
    className: "bg-orange-100 text-orange-800",
  },
  SEVERE: {
    label: "Severe Risk",
    className: "bg-red-100 text-red-800",
  },
  NO_TRAVEL: {
    label: "No Travel",
    className: "bg-red-200 text-red-900",
  },
};

const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Time unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

export const CheckpointWeatherPanel = ({
  checkpoint,
  selectedForecastHour,
  onSelectForecastHour,
}: CheckpointWeatherPanelProps) => {
  const forecastHours = checkpoint.forecasts.map(
    (forecast) => forecast.forecast_hour
  );

  const selectedForecast =
    checkpoint.forecasts.find(
      (forecast) => forecast.forecast_hour === selectedForecastHour
    ) ?? checkpoint.forecasts[0];

  if (!selectedForecast) {
    return null;
  }

  const riskStyle = RISK_STYLES[selectedForecast.risk_level];

  return (
    <section
      aria-label={`Weather details for ${checkpoint.name}`}
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {checkpoint.name}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Estimated forecast time:{" "}
            {formatDateTime(selectedForecast.estimated_time)}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${riskStyle.className}`}
        >
          {riskStyle.label}
        </span>
      </div>

      <ForecastSelector
        forecastHours={forecastHours}
        selectedForecastHour={selectedForecast.forecast_hour}
        onSelect={onSelectForecastHour}
      />

      <div>
        <p className="mb-3 text-sm font-medium text-slate-700">
          Weather conditions
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <WeatherMetric
            label="Temperature"
            value={`${selectedForecast.weather.temperature_f}°F`}
          />

          <WeatherMetric
            label="Wind speed"
            value={`${selectedForecast.weather.wind_speed_mph} mph`}
          />

          <WeatherMetric
            label="Precipitation"
            value={`${selectedForecast.weather.precipitation_probability}%`}
          />

          <WeatherMetric
            label="Visibility"
            value={`${selectedForecast.weather.visibility_miles} miles`}
          />
        </div>
      </div>

      <div className="rounded-lg bg-slate-50 p-4">
        <p className="text-sm font-medium text-slate-700">
          Weather summary
        </p>

        <p className="mt-1 text-sm text-slate-600">
          {selectedForecast.weather.description}
        </p>
      </div>
    </section>
  );
};
