"use client";

import { useState } from "react";

import { DashboardHeader } from "@/components/layout/dashboard_header";
import { RoutePlanningForm } from "@/features/route_planning/components/route_planning_form";

import type { RouteAnalysisRequest } from "@/features/route_planning/types/route";

export default function Home() {
  const [submittedRequest, setSubmittedRequest] =
    useState<RouteAnalysisRequest | null>(null);

  const handleRouteSubmit = (request: RouteAnalysisRequest): void => {
    setSubmittedRequest(request);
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
            Weather-aware truck routing
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Analyse alternative routes using weather forecasts, truck load
            weight and estimated travel conditions.
          </p>
        </section>

        <section className="grid items-start gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 lg:col-span-4">
            <div className="mb-6">
              <h2 className="text-base font-semibold">
                Plan your journey
              </h2>

              <p className="mt-1 text-sm text-muted">
                Enter your journey details to prepare a route analysis.
              </p>
            </div>

            <RoutePlanningForm onSubmit={handleRouteSubmit} />
          </div>

          <div className="flex min-h-[420px] flex-col rounded-xl border border-border bg-surface p-5 sm:p-6 lg:col-span-8">
            <div>
              <h2 className="text-base font-semibold">
                Route overview
              </h2>

              <p className="mt-1 text-sm text-muted">
                Your alternative routes and weather conditions will appear
                here.
              </p>
            </div>

            <div className="flex flex-1 items-center justify-center py-12">
              {submittedRequest ? (
                <div
                  role="status"
                  className="max-w-md text-center"
                >
                  <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="size-6"
                      aria-hidden="true"
                    >
                      <path
                        d="m5 12 4 4L19 6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <h3 className="text-sm font-semibold text-foreground">
                    Route details validated
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted">
                    Your journey from {submittedRequest.origin.name} to{" "}
                    {submittedRequest.destination.name} is ready for
                    analysis. The route-analysis API has not been connected
                    yet.
                  </p>
                </div>
              ) : (
                <div className="max-w-sm text-center">
                  <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-slate-100 text-muted">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      className="size-6"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 6.5h16M4 12h16M4 17.5h16"
                        strokeLinecap="round"
                      />
                      <circle cx="8" cy="6.5" r="2" fill="currentColor" />
                      <circle cx="16" cy="12" r="2" fill="currentColor" />
                      <circle cx="10" cy="17.5" r="2" fill="currentColor" />
                    </svg>
                  </div>

                  <h3 className="text-sm font-semibold text-foreground">
                    Your route analysis will appear here
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted">
                    Complete the journey details and select Analyze routes
                    to prepare your request.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
