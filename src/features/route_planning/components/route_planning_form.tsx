"use client";

import {
  useState, useEffect, startTransition, type FormEvent
} from "react";

import { LocationAutocomplete } from "./location_autocomplete";

import type { LocationSelection } from "@/features/route_planning/types/location";
import type { RouteAnalysisRequest, SamplingIntervalMiles } from "@/features/route_planning/types/route";
import { RoutePlanningFormProps } from "./types/props_types";
import { getMinimumDepartureDateTime, isSamplingInterval } from "./utilities/extended_functions";


export const RoutePlanningForm = ({
  onSubmit, isSubmitting
}: RoutePlanningFormProps) => {
  const [origin, setOrigin] = useState<LocationSelection | null>(null);
  const [destination, setDestination] = useState<LocationSelection | null>(null);

  const MAX_DEPARTURE_DATE_TIME = "2030-12-31T23:59";
  const [minDateTime, setMinDateTime] = useState<string>('');

  useEffect(() => {
    startTransition(() => {
      setMinDateTime(getMinimumDepartureDateTime());
    });
  }, []);

  const [departureTime, setDepartureTime] = useState("");
  const [loadWeight, setLoadWeight] = useState("");
  const [samplingInterval, setSamplingInterval] = useState<SamplingIntervalMiles>(25);

  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setFormError(null);

    if (!origin) {
      setFormError("Please select a valid origin from the suggestions.");
      return;
    }

    if (!destination) {
      setFormError("Please select a valid destination from the suggestions.");
      return;
    }

    if (
      origin.latitude === destination.latitude &&
      origin.longitude === destination.longitude
    ) {
      setFormError("Origin and destination must be different locations.");
      return;
    }

    if (!departureTime) {
      setFormError("Please select a departure date and time.");
      return;
    }

    const parsedDepartureTime = new Date(departureTime);

    if (Number.isNaN(parsedDepartureTime.getTime())) {
      setFormError("Please enter a valid departure date and time.");
      return;
    }

    if (parsedDepartureTime.getTime() <= Date.now()) {
      setFormError("Departure date and time must be in the future.");
      return;
    }

    if (
      parsedDepartureTime.getTime() >
      new Date(MAX_DEPARTURE_DATE_TIME).getTime()
    ) {
      setFormError(
        "Departure date and time cannot be later than December 31, 2030."
      );
      return;
    }

    const parsedLoadWeight = Number(loadWeight);

    if (
      !Number.isFinite(parsedLoadWeight) ||
      !Number.isInteger(parsedLoadWeight) ||
      parsedLoadWeight <= 0
    ) {
      setFormError("Truck load weight must be a positive whole number.");
      return;
    }

    if (!isSamplingInterval(samplingInterval)) {
      setFormError("Please select a valid weather sampling interval.");
      return;
    }

    const request: RouteAnalysisRequest = {
      origin,
      destination,
      departure_time: parsedDepartureTime.toISOString(),
      load_weight_lbs: parsedLoadWeight,
      sampling_interval_miles: samplingInterval,
    };

    onSubmit(request);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <LocationAutocomplete
          label="Origin"
          placeholder="Enter starting location"
          value={origin}
          onChange={setOrigin}
          required
        />

        <LocationAutocomplete
          label="Destination"
          placeholder="Enter destination"
          value={destination}
          onChange={setDestination}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="departure-time"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Departure date and time
            <span aria-hidden="true" className="ml-1 text-red-500">
              *
            </span>
          </label>

          <input
            id="departure-time"
            type="datetime-local"
            value={departureTime}
            min={minDateTime}
            max={MAX_DEPARTURE_DATE_TIME}
            onChange={(event) => setDepartureTime(event.target.value)}
            required
            className="w-full rounded-lg border border-border bg-white px-3 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label
            htmlFor="load-weight"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Truck load weight
            <span aria-hidden="true" className="ml-1 text-red-500">
              *
            </span>
          </label>

          <div className="relative">
            <input
              id="load-weight"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={loadWeight}
              onChange={(event) => setLoadWeight(event.target.value)}
              placeholder="e.g. 35000"
              required
              className="w-full rounded-lg border border-border bg-white px-3 py-3 pr-14 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />

            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">
              lbs
            </span>
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="sampling-interval"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          Weather sampling interval
        </label>

        <select
          id="sampling-interval"
          value={samplingInterval}
          onChange={(event) => {
            const nextValue = Number(event.target.value);

            if (isSamplingInterval(nextValue)) {
              setSamplingInterval(nextValue);
            }
          }}
          className="w-full rounded-lg border border-border bg-white px-3 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          <option value={10}>Every 10 miles</option>
          <option value={25}>Every 25 miles</option>
          <option value={50}>Every 50 miles</option>
        </select>

        <p className="mt-2 text-xs leading-5 text-muted">
          Choose how frequently weather conditions should be sampled along
          the route.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer"
      >
        {isSubmitting ? "Analyzing routes..." : "Analyze routes"}
      </button>

      <p className="text-center text-xs text-muted">
        Route recommendations will account for weather conditions and truck
        load weight.
      </p>
    </form>
  );
};
