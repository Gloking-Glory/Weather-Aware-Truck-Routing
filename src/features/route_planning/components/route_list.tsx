import { RouteCard } from "./route_card";

import type { RouteAnalysisResponse } from "@/features/route_planning/types/route";

interface RouteListProps {
  analysis: RouteAnalysisResponse;
  selectedRouteId: string | null;
  onSelectRoute: (routeId: string) => void;
}

export function RouteList({
  analysis,
  selectedRouteId,
  onSelectRoute,
}: RouteListProps) {
  return (
    <section aria-label="Alternative routes" className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-foreground">
          Alternative routes
        </h2>

        <p className="mt-1 text-sm text-muted">
          Compare available routes and their weather risk.
        </p>
      </div>

      <div className="space-y-3">
        {analysis.routes.map((route) => (
          <RouteCard
            key={route.id}
            route={route}
            isRecommended={route.id === analysis.recommended_route_id}
            isSelected={route.id === selectedRouteId}
            onSelect={onSelectRoute}
          />
        ))}
      </div>
    </section>
  );
}
