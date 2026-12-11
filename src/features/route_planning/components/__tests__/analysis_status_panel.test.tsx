import { render, screen } from "@testing-library/react";

import { AnalysisStatusPanel } from "../analysis_status_panel";

import type { AnalysisStatus, WeatherProviderStatus, } from "@/features/route_planning/types/route";

describe("AnalysisStatusPanel", () => {
  describe("analysis outcomes", () => {
    it("displays the recommended outcome", () => {
      render(
        <AnalysisStatusPanel
          analysisStatus="RECOMMENDED"
          weatherProviderStatus="AVAILABLE"
        />
      );

      expect(screen.getByText("ANALYSIS OUTCOME")).toBeInTheDocument();

      expect(screen.getByText("RECOMMENDED")).toBeInTheDocument();

      expect(
        screen.getByText("A route recommendation is available.")
      ).toBeInTheDocument();
    });

    it("displays the no safe route outcome", () => {
      render(
        <AnalysisStatusPanel
          analysisStatus="NO_SAFE_ROUTE"
          weatherProviderStatus="AVAILABLE"
        />
      );

      expect(screen.getByText("NO SAFE ROUTE")).toBeInTheDocument();

      expect(
        screen.getByText(
          "No safe route could be recommended. Every available route contains a known no-travel hazard."
        )
      ).toBeInTheDocument();
    });

    it("displays the insufficient data outcome", () => {
      render(
        <AnalysisStatusPanel
          analysisStatus="INSUFFICIENT_DATA"
          weatherProviderStatus="AVAILABLE"
        />
      );

      expect(screen.getByText("INSUFFICIENT DATA")).toBeInTheDocument();

      expect(
        screen.getByText(
          "There isn't enough complete assessment data to recommend a route."
        )
      ).toBeInTheDocument();
    });
  });

  describe("weather provider status", () => {
    it("displays the available provider status", () => {
      render(
        <AnalysisStatusPanel
          analysisStatus="RECOMMENDED"
          weatherProviderStatus="AVAILABLE"
        />
      );

      expect(screen.getByText("WEATHER PROVIDER")).toBeInTheDocument();

      expect(screen.getByText("AVAILABLE")).toBeInTheDocument();

      expect(
        screen.getByText("Weather provider data is available.")
      ).toBeInTheDocument();
    });

    it("displays the request failed provider status", () => {
      render(
        <AnalysisStatusPanel
          analysisStatus="RECOMMENDED"
          weatherProviderStatus="REQUEST_FAILED"
        />
      );

      expect(screen.getByText("REQUEST FAILED")).toBeInTheDocument();

      expect(
        screen.getByText(
          "The weather provider request failed. Some weather assessments may be unavailable."
        )
      ).toBeInTheDocument();
    });

    it("displays the response failed provider status", () => {
      render(
        <AnalysisStatusPanel
          analysisStatus="RECOMMENDED"
          weatherProviderStatus="RESPONSE_FAILED"
        />
      );

      expect(screen.getByText("RESPONSE FAILED")).toBeInTheDocument();

      expect(
        screen.getByText(
          "The weather provider returned an unusable response."
        )
      ).toBeInTheDocument();
    });

    it("displays the invalid data provider status", () => {
      render(
        <AnalysisStatusPanel
          analysisStatus="RECOMMENDED"
          weatherProviderStatus="INVALID_DATA"
        />
      );

      expect(screen.getByText("INVALID DATA")).toBeInTheDocument();

      expect(
        screen.getByText(
          "The weather provider returned invalid data."
        )
      ).toBeInTheDocument();
    });
  });

  it("renders the analysis outcome inside an accessible region", () => {
    render(
      <AnalysisStatusPanel
        analysisStatus="RECOMMENDED"
        weatherProviderStatus="AVAILABLE"
      />
    );

    expect(
      screen.getByRole("region", { name: "Analysis outcome" })
    ).toBeInTheDocument();
  });

  it("renders every supported analysis status and provider status", () => {
    const analysisStatuses: AnalysisStatus[] = [
      "RECOMMENDED",
      "NO_SAFE_ROUTE",
      "INSUFFICIENT_DATA",
    ];

    const providerStatuses: WeatherProviderStatus[] = [
      "AVAILABLE",
      "REQUEST_FAILED",
      "RESPONSE_FAILED",
      "INVALID_DATA",
    ];

    analysisStatuses.forEach((analysisStatus) => {
      providerStatuses.forEach((weatherProviderStatus) => {
        const { unmount } = render(
          <AnalysisStatusPanel
            analysisStatus={analysisStatus}
            weatherProviderStatus={weatherProviderStatus}
          />
        );

        expect(
          screen.getByRole("region", { name: "Analysis outcome" })
        ).toBeInTheDocument();

        expect(
          screen.getByText(analysisStatus.replaceAll("_", " "))
        ).toBeInTheDocument();

        expect(
          screen.getByText(weatherProviderStatus.replaceAll("_", " "))
        ).toBeInTheDocument();

        unmount();
      });
    });
  });
});
