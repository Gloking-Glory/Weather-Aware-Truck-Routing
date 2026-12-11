import type { AnalysisStatus, WeatherProviderStatus, } from "@/features/route_planning/types/route";
import { AnalysisStatusPanelProps } from "./types/props_types";

const ANALYSIS_MESSAGES: Record<AnalysisStatus, string> = {
  RECOMMENDED:
    "A route recommendation is available.",
  NO_SAFE_ROUTE:
    "No safe route could be recommended. Every available route contains a known no-travel hazard.",
  INSUFFICIENT_DATA:
    "There isn't enough complete assessment data to recommend a route.",
};

const PROVIDER_MESSAGES: Record<WeatherProviderStatus, string> = {
  AVAILABLE: "Weather provider data is available.",
  REQUEST_FAILED:
    "The weather provider request failed. Some weather assessments may be unavailable.",
  RESPONSE_FAILED:
    "The weather provider returned an unusable response.",
  INVALID_DATA:
    "The weather provider returned invalid data.",
};

export function AnalysisStatusPanel({
  analysisStatus,
  weatherProviderStatus,
}: AnalysisStatusPanelProps) {
  return (
    <section
      aria-label="Analysis outcome"
      className="space-y-2 rounded-xl border border-border bg-surface p-4"
    >
      <div>
        <p className="text-xs font-medium text-muted">
          ANALYSIS OUTCOME
        </p>
        <p className="mt-1 text-sm font-semibold text-foreground">
          {analysisStatus.replaceAll("_", " ")}
        </p>
        <p className="mt-1 text-sm text-muted">
          {ANALYSIS_MESSAGES[analysisStatus]}
        </p>
      </div>

      <div className="border-t border-border pt-2">
        <p className="text-xs font-medium text-muted">
          WEATHER PROVIDER
        </p>
        <p className="mt-1 text-sm font-semibold text-foreground">
          {weatherProviderStatus.replaceAll("_", " ")}
        </p>
        <p className="mt-1 text-sm text-muted">
          {PROVIDER_MESSAGES[weatherProviderStatus]}
        </p>
      </div>
    </section>
  );
}
