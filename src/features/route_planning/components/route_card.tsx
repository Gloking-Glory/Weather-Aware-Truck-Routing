import type { RouteAlternative } from "@/features/route_planning/types/route";
import type { RiskLevel } from "@/features/route_planning/types/weather";
import { RouteCardProps } from "./types/props_types";
import { formatDuration, formatMiles } from "./utilities/extended_functions";

const RISK_STYLES: Record<RiskLevel, string> = {
  LOW: "bg-emerald-50 text-emerald-700",
  MODERATE: "bg-amber-50 text-amber-700",
  HIGH: "bg-orange-50 text-orange-700",
  SEVERE: "bg-red-50 text-red-700",
  NO_TRAVEL: "bg-red-100 text-red-800",
};

export function RouteCard({
  route,
  isRecommended,
  isSelected,
  onSelect,
}: RouteCardProps) {
  const riskSummary = route.risk_summary_miles;

  const riskEntries: { level: RiskLevel; miles: number }[] = [
    { level: "LOW", miles: riskSummary.low_miles },
    { level: "MODERATE", miles: riskSummary.moderate_miles },
    { level: "HIGH", miles: riskSummary.high_miles },
    { level: "SEVERE", miles: riskSummary.severe_miles },
    { level: "NO_TRAVEL", miles: riskSummary.no_travel_miles },
  ];

  return (
    <button
      type="button"
      onClick={() => onSelect(route.id)}
      aria-pressed={isSelected}
      className={`w-full rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
        isSelected
          ? "border-primary bg-blue-50/40 ring-1 ring-primary"
          : "border-border bg-white hover:border-slate-300"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            {route.name}
          </h3>

          <p className="mt-1 text-xs text-muted">{route.id}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {isRecommended && (
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-white">
              Recommended
            </span>
          )}

          {isSelected && (
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
              Selected
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-muted">Distance</p>
          <p className="mt-1 text-lg font-semibold">
            {route.distance_miles.toLocaleString("en-US")} mi
          </p>
        </div>

        <div>
          <p className="text-xs text-muted">Estimated duration</p>
          <p className="mt-1 text-lg font-semibold">
            {formatDuration(route.duration_minutes)}
          </p>
        </div>
      </div>

      <div className="mt-4 border-t border-border pt-3">
        <p className="mb-2 text-xs font-medium text-muted">
          Risk breakdown
        </p>

        <div className="flex flex-wrap gap-2">
          {riskEntries.map(({ level, miles }) => {
            if (miles <= 0) return null;

            return (
              <span
                key={level}
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${RISK_STYLES[level]}`}
              >
                {level.replace("_", " ")}: {formatMiles(miles)}
              </span>
            );
          })}

          {riskSummary.partially_assessed_miles > 0 && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              Partially assessed:{" "}
              {formatMiles(riskSummary.partially_assessed_miles)}
            </span>
          )}

          {riskSummary.unavailable_miles > 0 && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              Unavailable: {formatMiles(riskSummary.unavailable_miles)}
            </span>
          )}

          {riskSummary.assessment_status === "UNAVAILABLE" && (
            <span className="text-xs text-muted">
              Risk assessment unavailable
            </span>
          )}
        </div>

        {riskSummary.average_risk_score !== null && (
          <p className="mt-2 text-xs text-muted">
            Average risk score:{" "}
            {riskSummary.average_risk_score.toFixed(2)}
          </p>
        )}
      </div>

      <div className="mt-3 flex justify-between text-xs text-muted">
        <span>{route.checkpoints.length} weather checkpoints</span>
        <span>{route.risk_segments.length} route segments</span>
      </div>
    </button>
  );
}