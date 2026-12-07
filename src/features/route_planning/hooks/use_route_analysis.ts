"use client";

import { useMutation } from "@tanstack/react-query";

import { routeService } from "@/features/route_planning/services/route_service_instance";

import type { RouteAnalysisRequest } from "@/features/route_planning/types/route";

export function useRouteAnalysis() {
  return useMutation({
    mutationFn: (request: RouteAnalysisRequest) =>
      routeService.analyzeRoute(request),
  });
}