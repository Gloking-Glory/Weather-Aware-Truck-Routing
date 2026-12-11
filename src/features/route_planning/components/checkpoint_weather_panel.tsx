import { ForecastSelector } from "./forecast_selector";
import { CheckpointWeatherPanelProps } from "./types/props_types";
import { WeatherMetric } from "./weather_metric";
import type {
  AssessmentStatus, RiskLevel, WeatherConditions,
} from "@/features/route_planning/types/weather";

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

const ASSESSMENT_LABELS: Record<AssessmentStatus, string> = {
  COMPLETE: "Complete assessment",
  PARTIAL: "Partial assessment",
  UNAVAILABLE: "Assessment unavailable",
};

const METERS_PER_MILE = 1609.344;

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

const formatValue = (
  value: number | null,
  unit: string
): string => {
  if (value === null) {
    return "Unavailable";
  }

  return `${value.toLocaleString("en-US", {
    maximumFractionDigits: 1,
  })} ${unit}`;
};

const formatVisibility = (
  visibilityMeters: number | null
): string => {
  if (visibilityMeters === null) {
    return "Unavailable";
  }

  const visibilityMiles = visibilityMeters / METERS_PER_MILE;

  return `${visibilityMiles.toLocaleString("en-US", {
    maximumFractionDigits: 1,
  })} miles`;
};

const getCheckpointLabel = (
  checkpointIndex: number,
  distanceMiles: number
): string => {
  const distance = distanceMiles.toLocaleString("en-US", {
    maximumFractionDigits: 1,
  });

  return `Checkpoint ${checkpointIndex + 1} · ${distance} miles`;
};

const getWeatherSummary = (
  weather: WeatherConditions | null
): string => {
  if (!weather) {
    return "Weather data is unavailable for this forecast.";
  }

  const details = [
    `Rainfall accumulation (previous hour): ${formatValue(
      weather.rainfall_inches,
      "in"
    )}`,
    `Snowfall accumulation (previous hour): ${formatValue(
      weather.snowfall_inches,
      "in"
    )}`,
  ];

  return details.join(" · ");
};

export const CheckpointWeatherPanel = ({
  checkpoint,
  selectedForecastHour,
  onSelectForecastHour,
}: CheckpointWeatherPanelProps) => {
  const selectedForecast = checkpoint.forecasts.find(
    (forecast) => forecast.forecast_hour === selectedForecastHour
  );

  const riskLevel = selectedForecast?.risk.overall_risk ?? null;

  const riskStyle = riskLevel
    ? RISK_STYLES[riskLevel]
    : {
        label: "Risk unavailable",
        className: "bg-slate-100 text-slate-600",
      };

  const weather = selectedForecast?.weather ?? null;

  return (
    <section
      aria-label={`Weather details for checkpoint ${checkpoint.checkpoint_index + 1}`}
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {getCheckpointLabel(
              checkpoint.checkpoint_index,
              checkpoint.distance_miles
            )}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
              Estimated forecast time:{" "}
              {selectedForecast
                ? formatDateTime(selectedForecast.estimated_time)
                : "Forecast unavailable"}
          </p>
        </div>

        <div className="space-y-1 text-right">
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${riskStyle.className}`}
          >
            {riskStyle.label}
          </span>

          <p className="text-xs text-slate-500">
            {selectedForecast
              ? ASSESSMENT_LABELS[selectedForecast.risk.assessment_status]
              : "No data for this forecast hour"}
          </p>
        </div>
      </div>

      <ForecastSelector
        selectedForecastHour={selectedForecastHour}
        onSelect={onSelectForecastHour}
      />

      <div>
        <p className="mb-3 text-sm font-medium text-slate-700">
          Weather conditions
        </p>

        {weather ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <WeatherMetric
              label="Temperature"
              value={formatValue(weather.temperature_f, "°F")}
            />

            <WeatherMetric
              label="Wind speed"
              value={formatValue(weather.wind_speed_mph, "mph")}
            />

            <WeatherMetric
              label="Precipitation probability"
              value={formatValue(
                weather.precipitation_probability_percent,
                "%"
              )}
            />

            <WeatherMetric
              label="Visibility"
              value={formatVisibility(weather.visibility_meters)}
            />
          </div>
        ) : (
          <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
            Weather data is unavailable for this forecast.
          </p>
        )}
      </div>

      <div className="rounded-lg bg-slate-50 p-4">
        <p className="text-sm font-medium text-slate-700">
          Weather summary
        </p>

        <p className="mt-1 text-sm text-slate-600">
          {getWeatherSummary(weather)}
        </p>

        <p className="mt-2 text-xs text-slate-500">
          Rainfall and snowfall values represent accumulated amounts over
          the preceding hour, not instantaneous precipitation rates.
        </p>

        {weather && (
          <p className="mt-2 text-xs text-slate-500">
            Weather sample time: {formatDateTime(weather.sample_time)}
          </p>
        )}
      </div>
    </section>
  );
};
