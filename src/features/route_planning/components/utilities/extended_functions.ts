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