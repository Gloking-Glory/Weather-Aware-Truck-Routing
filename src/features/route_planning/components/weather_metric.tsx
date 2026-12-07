import { WeatherMetricProps } from "./types/props_types";

export const WeatherMetric = ({
  label,
  value,
  description,
}: WeatherMetricProps) => {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-sm font-medium text-slate-500">{label}</p>

      <p className="mt-2 text-xl font-semibold text-slate-900">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      )}
    </div>
  );
};