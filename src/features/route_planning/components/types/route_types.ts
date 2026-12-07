import { LocationSelection } from "../../types/location";

export interface LocationAutocompleteProps {
  label: string;
  placeholder?: string;
  value: LocationSelection | null;
  onChange: (location: LocationSelection | null) => void;
  required?: boolean;
}

export type SearchStatus = "idle" | "pending" | "success" | "error";