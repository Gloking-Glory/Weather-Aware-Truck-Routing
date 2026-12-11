import { HttpRouteService } from "./http_route_service";
import type { RouteService } from "./route_service";

const routeApiBaseUrl =
  process.env.NEXT_PUBLIC_ROUTE_API_BASE_URL ?? "";

export const routeService: RouteService =
  new HttpRouteService(routeApiBaseUrl);