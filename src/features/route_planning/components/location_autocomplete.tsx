"use client";

import {
  useEffect, useId, useRef, useState,
  type ChangeEvent, type KeyboardEvent,
} from "react";

import { useDebounce } from "@/hooks/use_debounce";
import { searchLocations } from "@/services/location_search_service";

import type { LocationSuggestion } from "@/features/route_planning/types/location";
import { LocationAutocompleteProps, SearchStatus } from "./types/route_types";

export const LocationAutocomplete = ({
  label,
  placeholder = "Search for a location",
  value,
  onChange,
  required = false,
}: LocationAutocompleteProps) => {
  const inputId = useId();
  const listboxId = useId();

  const containerRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [query, setQuery] = useState(value?.name ?? "");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [searchStatus, setSearchStatus] = useState<SearchStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const normalizedQuery = query.trim();
  const debouncedQuery = useDebounce(normalizedQuery, 400);

  const hasSelection = value !== null;

  const isLoading =
    searchStatus === "pending" && normalizedQuery.length >= 3;

  const showNoResults =
    searchStatus === "success" && suggestions.length === 0;

  const activeOptionId =
    activeIndex >= 0 && suggestions[activeIndex]
      ? `${listboxId}-option-${activeIndex}`
      : undefined;

  // Search for locations after the debounce period.
  useEffect(() => {
    if (
      hasSelection ||
      normalizedQuery.length < 3 ||
      normalizedQuery !== debouncedQuery
    ) {
      return;
    }

    const controller = new AbortController();

    abortControllerRef.current = controller;

    const fetchLocations = async (): Promise<void> => {
      try {
        const results = await searchLocations(
          debouncedQuery,
          controller.signal
        );

        if (controller.signal.aborted) {
          return;
        }

        setSuggestions(results);
        setSearchStatus("success");
        setIsOpen(true);
        setActiveIndex(-1);
      } catch (caughtError) {
        if (controller.signal.aborted) {
          return;
        }

        setSuggestions([]);

        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Unable to search locations."
        );

        setSearchStatus("error");
        setIsOpen(true);
      }
    };

    void fetchLocations();

    return () => {
      controller.abort();

      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    };
  }, [debouncedQuery, normalizedQuery, hasSelection]);

  // Close the suggestions when the user clicks outside the component.
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement>
  ): void => {
    const nextQuery = event.target.value;
    const trimmedQuery = nextQuery.trim();

    // Cancel any request associated with the previous query.
    abortControllerRef.current?.abort();

    setQuery(nextQuery);
    setSuggestions([]);
    setError(null);
    setActiveIndex(-1);

    // Editing a selected location invalidates its previous coordinates.
    if (hasSelection) {
      onChange(null);
    }

    if (trimmedQuery.length >= 3) {
      setSearchStatus("pending");
      setIsOpen(true);
    } else {
      setSearchStatus("idle");
      setIsOpen(false);
    }
  };

  const handleSelect = (location: LocationSuggestion): void => {
    // Cancel any outstanding search request.
    abortControllerRef.current?.abort();

    onChange({
      name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
    });

    setQuery(location.name);
    setSuggestions([]);
    setError(null);
    setSearchStatus("idle");
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLInputElement>
  ): void => {
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!isOpen || suggestions.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveIndex((current) =>
        current >= suggestions.length - 1 ? 0 : current + 1
      );

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1
      );

      return;
    }

    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();

      const selectedLocation = suggestions[activeIndex];

      if (selectedLocation) {
        handleSelect(selectedLocation);
      }
    }
  };

  const handleFocus = (): void => {
    if (normalizedQuery.length >= 3 && !hasSelection) {
      setIsOpen(true);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <label
        htmlFor={inputId}
        className="mb-2 block text-sm font-medium text-foreground"
      >
        {label}

        {required && (
          <span aria-hidden="true" className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      <input
        id={inputId}
        type="text"
        value={query}
        placeholder={placeholder}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        autoComplete="off"
        required={required}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isOpen && suggestions.length > 0}
        aria-controls={
          isOpen && suggestions.length > 0 ? listboxId : undefined
        }
        aria-activedescendant={activeOptionId}
        aria-required={required}
        className="w-full rounded-lg border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
      />

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-lg border border-border bg-white shadow-lg">
          {isLoading && (
            <p
              role="status"
              aria-live="polite"
              className="px-4 py-3 text-sm text-muted"
            >
              Searching locations...
            </p>
          )}

          {searchStatus === "error" && error && (
            <p
              role="alert"
              className="px-4 py-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          {showNoResults && (
            <p
              role="status"
              className="px-4 py-3 text-sm text-muted"
            >
              No locations found.
            </p>
          )}

          {suggestions.length > 0 && (
            <ul
              id={listboxId}
              role="listbox"
              aria-label={`${label} suggestions`}
              className="max-h-64 overflow-y-auto py-1"
            >
              {suggestions.map((suggestion, index) => (
                <li
                  key={suggestion.id}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={`cursor-pointer px-4 py-3 text-sm transition ${
                    index === activeIndex
                      ? "bg-slate-100 text-foreground"
                      : "text-muted hover:bg-slate-50"
                  }`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleSelect(suggestion)}
                >
                  {suggestion.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
