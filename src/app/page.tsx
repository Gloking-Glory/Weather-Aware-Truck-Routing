"use client";

import { useState } from "react";

import { DashboardHeader } from "@/components/layout/dashboard_header";
import { RoutePlanningForm } from "@/features/route_planning/components/route_planning_form";
import { RouteList } from "@/features/route_planning/components/route_list";
import RouteMap from "@/features/route_planning/components/route_map";
import { useRouteAnalysis } from "@/features/route_planning/hooks/use_route_analysis";
import type { RouteAnalysisRequest } from "@/features/route_planning/types/route";
import { CheckpointWeatherPanel } from "@/features/route_planning/components/checkpoint_weather_panel";
import { AnalysisStatusPanel } from "@/features/route_planning/components/analysis_status_panel";

export default function Home() {
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<RouteAnalysisRequest | null>(null);
  const [selectedCheckpointIndex, setSelectedCheckpointIndex] = useState<number | null>(null);
  const [selectedForecastHour, setSelectedForecastHour] = useState<number>(0);

  const routeAnalysis = useRouteAnalysis();

  const selectedRoute = routeAnalysis.data?.routes.find(
    (route) => route.id === selectedRouteId
  );

  const selectedCheckpoint =
    selectedRoute?.checkpoints.find(
      (checkpoint) =>
        checkpoint.checkpoint_index === selectedCheckpointIndex
    ) ?? selectedRoute?.checkpoints[0];

  const handleRouteSubmit = (request: RouteAnalysisRequest): void => {
    setSelectedRouteId(null);
    setSelectedCheckpointIndex(null);
    setSelectedForecastHour(0);
    setSubmittedRequest(request);

    routeAnalysis.mutate(request, {
      onSuccess: (data) => {
        const initialRouteId =
          data.recommended_route_id ?? data.routes[0]?.id ?? null;

        setSelectedRouteId(initialRouteId);

        const initialRoute = data.routes.find(
          (route) => route.id === initialRouteId
        );

        setSelectedCheckpointIndex(
          initialRoute?.checkpoints[0]?.checkpoint_index ?? null
        );
      },
    });
  };

  const handleRouteSelect = (routeId: string): void => {
    setSelectedRouteId(routeId);

    const route = routeAnalysis.data?.routes.find(
      (item) => item.id === routeId
    );

    setSelectedCheckpointIndex(
      route?.checkpoints[0]?.checkpoint_index ?? null
    );
  };

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-5 py-8 sm:px-8">
        <section className="mb-8">
          <p className="mb-2 text-sm font-medium text-primary">
            ROUTE PLANNING
          </p>

          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Weather-Aware Truck Routing
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Analyse alternative routes using weather forecasts, truck load
            weight and estimated travel conditions.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-xl border border-border bg-surface p-5 sm:p-6">
              <div className="mb-6">
                <h2 className="text-base font-semibold">
                  Plan your journey
                </h2>

                <p className="mt-1 text-sm text-muted">
                  Enter your journey details to prepare a route analysis.
                </p>
              </div>

              <RoutePlanningForm
                onSubmit={handleRouteSubmit}
                isSubmitting={routeAnalysis.isPending}
              />
            </div>

            {routeAnalysis.isSuccess && selectedCheckpoint && (
              <CheckpointWeatherPanel
                checkpoint={selectedCheckpoint}
                selectedForecastHour={selectedForecastHour}
                onSelectForecastHour={setSelectedForecastHour}
              />
            )}
          </div>

          <div className="min-h-[420px] rounded-xl border border-border bg-surface p-5 sm:p-6 lg:col-span-8">
            {routeAnalysis.isPending && (
              <div
                role="status"
                className="flex min-h-[350px] flex-col items-center justify-center text-center"
              >
                <div className="size-8 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />

                <p className="mt-4 text-sm font-medium">
                  Analyzing alternative routes...
                </p>

                <p className="mt-2 text-sm text-muted">
                  Evaluating route information and weather conditions.
                </p>
              </div>
            )}

            {routeAnalysis.isError && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4"
              >
                <h2 className="text-sm font-semibold text-red-800">
                  Route analysis failed
                </h2>

                <p className="mt-2 text-sm text-red-700">
                  {routeAnalysis.error instanceof Error
                    ? routeAnalysis.error.message
                    : "Something went wrong while analyzing the routes."}
                </p>

                <button
                  type="button"
                  onClick={() => routeAnalysis.reset()}
                  className="mt-3 text-sm font-medium text-red-800 underline"
                >
                  Dismiss error
                </button>
              </div>
            )}

            {routeAnalysis.isSuccess &&
              routeAnalysis.data &&
              submittedRequest && (
                <div className="space-y-6">
                  <AnalysisStatusPanel
                    analysisStatus={routeAnalysis.data.analysis_status}
                    weatherProviderStatus={routeAnalysis.data.weather_provider_status}
                  />

                  {routeAnalysis.data.routes.length > 0 && (
                    <>
                      {selectedRouteId && (
                        <section
                          aria-label="Route map"
                          className="sticky top-0 z-20 space-y-3 bg-background pb-4 pt-2"
                        >
                          <div>
                            <h2 className="text-base font-semibold">
                              Route Overview
                            </h2>

                            <p className="mt-1 text-sm text-muted">
                              Select a route below to highlight it on the map.
                            </p>
                          </div>

                          <RouteMap
                            routes={routeAnalysis.data.routes}
                            selectedRouteId={selectedRouteId}
                            origin={submittedRequest.origin}
                            destination={submittedRequest.destination}
                            selectedCheckpointIndex={selectedCheckpointIndex}
                            selectedForecastHour={selectedForecastHour}
                            onSelectCheckpoint={setSelectedCheckpointIndex}
                          />
                        </section>
                      )}

                      <RouteList
                        analysis={routeAnalysis.data}
                        selectedRouteId={selectedRouteId}
                        onSelectRoute={handleRouteSelect}
                      />
                    </>
                  )}

                  {routeAnalysis.data.routes.length === 0 && (
                    <div
                      aria-label="Route results"
                      className="rounded-lg border border-border p-4"
                    >
                      <h2 className="text-sm font-semibold">
                        No alternative routes available
                      </h2>

                      <p className="mt-2 text-sm text-muted">
                        The analysis did not return any routes to compare.
                        Review the analysis outcome above for more information.
                      </p>
                    </div>
                  )}
                </div>
              )}

            {routeAnalysis.isIdle && (
              <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                <h2 className="text-sm font-semibold">
                  Your route analysis will appear here
                </h2>

                <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                  Complete the journey details and select Analyze routes
                  to compare alternative routes.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
