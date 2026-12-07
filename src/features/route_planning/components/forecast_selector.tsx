import { ForecastSelectorProps } from "./types/props_types";

function formatForecastLabel(hours: number): string {
  if (hours === 0) {
    return "Arrival";
  }

  return `+${hours} hours`;
}

export function ForecastSelector({
  forecastHours,
  selectedForecastHour,
  onSelect,
}: ForecastSelectorProps) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-foreground">
        Forecast period
      </legend>

      <div
        role="group"
        aria-label="Select forecast period"
        className="flex flex-wrap gap-2"
      >
        {forecastHours.map((hours) => {
          const isSelected = hours === selectedForecastHour;

          return (
            <button
              key={hours}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(hours)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                isSelected
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {formatForecastLabel(hours)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
