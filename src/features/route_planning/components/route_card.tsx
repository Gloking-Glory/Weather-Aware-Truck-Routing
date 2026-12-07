import type { RouteAlternative } from "@/features/route_planning/types/route";
import type { RiskLevel } from "@/features/route_planning/types/weather";

interface RouteCardProps {
  route: RouteAlternative;
  isRecommended: boolean;
  isSelected: boolean;
  onSelect: (routeId: string) => void;
}

const RISK_STYLES: Record<RiskLevel, string> = {
  LOW: "bg-emerald-50 text-emerald-700",
  MODERATE: "bg-amber-50 text-amber-700",
  HIGH: "bg-orange-50 text-orange-700",
  SEVERE: "bg-red-50 text-red-700",
  NO_TRAVEL: "bg-red-100 text-red-800",
};

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) return `${remainingMinutes} min`;
  if (remainingMinutes === 0) return `${hours} hr`;

  return `${hours} hr ${remainingMinutes} min`;
};

export function RouteCard({
  route,
  isRecommended,
  isSelected,
  onSelect,
}: RouteCardProps) {
  const riskEntries: { level: RiskLevel; count: number }[] = [
    { level: "LOW", count: route.risk_summary.low },
    { level: "MODERATE", count: route.risk_summary.moderate },
    { level: "HIGH", count: route.risk_summary.high },
    { level: "SEVERE", count: route.risk_summary.severe },
    { level: "NO_TRAVEL", count: route.risk_summary.no_travel },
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
          {riskEntries.map(({ level, count }) => {
            if (count === 0) return null;

            return (
              <span
                key={level}
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${RISK_STYLES[level]}`}
              >
                {level.replace("_", " ")}: {count}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex justify-between text-xs text-muted">
        <span>{route.checkpoints.length} weather checkpoints</span>
        <span>{route.risk_segments.length} route segments</span>
      </div>
    </button>
  );
}
