import type { ForecastSelectorProps } from "./types/props_types";

const FORECAST_MARKS = [0, 6, 12, 24, 36, 48];

export function ForecastSelector({
  selectedForecastHour,
  onSelect,
}: ForecastSelectorProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-foreground">
        Forecast period
      </legend>

      <div className="flex items-center justify-between">
        <label htmlFor="forecast-hour" className="text-sm text-muted">
          Selected forecast
        </label>

        <span className="text-sm font-semibold text-foreground">
          {selectedForecastHour === 0
            ? "Arrival"
            : `+${selectedForecastHour} hours`}
        </span>
      </div>

      <input
        id="forecast-hour"
        type="range"
        min={0}
        max={48}
        step={1}
        value={selectedForecastHour}
        onChange={(event) => onSelect(Number(event.target.value))}
        aria-label="Forecast hour"
        className="w-full cursor-pointer accent-blue-600"
      />

      <div className="flex justify-between text-xs text-muted">
        {FORECAST_MARKS.map((hour) => (
          <span key={hour}>{hour}</span>
        ))}
      </div>
    </fieldset>
  );
}
