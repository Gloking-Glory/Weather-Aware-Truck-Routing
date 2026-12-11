"use-client";

import { SamplingIntervalMiles } from "../../types/route";

const SAMPLING_INTERVALS: SamplingIntervalMiles[] = [10, 25, 50];

export const isSamplingInterval = (
  value: number
): value is SamplingIntervalMiles => {
  return SAMPLING_INTERVALS.includes(value as SamplingIntervalMiles);
};

export const getMinimumDepartureDateTime = (): string => {
  const minimum = new Date();

  // Round up to the next minute.
  minimum.setSeconds(0, 0);
  minimum.setMinutes(minimum.getMinutes() + 1);

  const pad = (value: number): string =>
    String(value).padStart(2, "0");

  return [
    minimum.getFullYear(),
    "-",
    pad(minimum.getMonth() + 1),
    "-",
    pad(minimum.getDate()),
    "T",
    pad(minimum.getHours()),
    ":",
    pad(minimum.getMinutes()),
  ].join("");
};

export const formatDuration = (minutes: number): string => {
  const totalMinutes = Math.round(minutes);

  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  if (hours === 0) return `${remainingMinutes} min`;
  if (remainingMinutes === 0) return `${hours} hr`;

  return `${hours} hr ${remainingMinutes} min`;
};

export const formatMiles = (miles: number): string =>
  `${miles.toLocaleString("en-US", {
    maximumFractionDigits: 1,
  })} mi`;