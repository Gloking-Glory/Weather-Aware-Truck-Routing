import { LocationSelection } from "../../types/location";
import { RouteAnalysisRequest } from "../../types/route";
import { RouteCheckpoint } from "../../types/weather";

import type { RouteAlternative } from "@/features/route_planning/types/route";
import type { AnalysisStatus, WeatherProviderStatus, } from "@/features/route_planning/types/route";

export interface LocationAutocompleteProps {
  label: string;
  placeholder?: string;
  value: LocationSelection | null;
  onChange: (location: LocationSelection | null) => void;
  required?: boolean;
}

export type SearchStatus = "idle" | "pending" | "success" | "error";

export interface RoutePlanningFormProps {
  onSubmit: (request: RouteAnalysisRequest) => void;
  isSubmitting: boolean;
}

export interface RouteMapProps {
  routes: RouteAlternative[];
  selectedRouteId: string;
  origin: LocationSelection;
  destination: LocationSelection;
  selectedCheckpointIndex: number | null;
  selectedForecastHour: number;
  onSelectCheckpoint: (checkpointIndex: number) => void;
}

export interface LeafletRouteMapProps {
  routes: RouteAlternative[];
  selectedRouteId: string;
  origin: LocationSelection;
  destination: LocationSelection;
  selectedCheckpointIndex: number | null;
  selectedForecastHour: number;
  onSelectCheckpoint: (checkpointIndex: number) => void;
}

export interface ForecastSelectorProps {
  selectedForecastHour: number;
  onSelect: (forecastHour: number) => void;
}

export interface WeatherMetricProps {
  label: string;
  value: string;
  description?: string;
}

export interface CheckpointWeatherPanelProps {
  checkpoint: RouteCheckpoint;
  selectedForecastHour: number;
  onSelectForecastHour: (forecastHour: number) => void;
}

export interface RouteCardProps {
  route: RouteAlternative;
  isRecommended: boolean;
  isSelected: boolean;
  onSelect: (routeId: string) => void;
}

export interface AnalysisStatusPanelProps {
  analysisStatus: AnalysisStatus;
  weatherProviderStatus: WeatherProviderStatus;
}
