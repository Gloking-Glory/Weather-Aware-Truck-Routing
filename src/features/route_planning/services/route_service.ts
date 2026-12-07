import type {
  RouteAnalysisRequest,
  RouteAnalysisResponse,
} from "@/features/route_planning/types/route";

export interface RouteService {
  analyzeRoute(
    request: RouteAnalysisRequest,
    signal?: AbortSignal
  ): Promise<RouteAnalysisResponse>;
}