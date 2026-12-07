import { MockRouteService } from "./mock_route_service";
import type { RouteService } from "./route_service";

export const routeService: RouteService = new MockRouteService();