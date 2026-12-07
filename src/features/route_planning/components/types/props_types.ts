import { LocationSelection } from "../../types/location";
import { RouteAnalysisRequest } from "../../types/route";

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