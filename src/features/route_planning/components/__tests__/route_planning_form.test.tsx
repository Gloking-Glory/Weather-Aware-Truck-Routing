import { fireEvent, render, screen } from "@testing-library/react";

import { RoutePlanningForm } from "../route_planning_form";

import type { LocationSelection } from "@/features/route_planning/types/location";
import type { RouteAnalysisRequest } from "@/features/route_planning/types/route";

// Keep these tests independent of the actual geocoding component.
jest.mock("../location_autocomplete", () => ({
  LocationAutocomplete: ({
    label,
    onChange,
  }: {
    label: string;
    onChange: (location: LocationSelection | null) => void;
  }) => {
    const isOrigin = label === "Origin";

    const location: LocationSelection = isOrigin
      ? {
          name: "Lagos",
          latitude: 6.5244,
          longitude: 3.3792,
        }
      : {
          name: "Ibadan",
          latitude: 7.3775,
          longitude: 3.947,
        };

    return (
      <div>
        <span>{label}</span>

        <button
          type="button"
          onClick={() => onChange(location)}
        >
          Select {label}
        </button>

        {!isOrigin && (
          <button
            type="button"
            onClick={() =>
              onChange({
                name: "Lagos",
                latitude: 6.5244,
                longitude: 3.3792,
              })
            }
          >
            Select same destination as origin
          </button>
        )}
      </div>
    );
  },
}));

const createFutureDateTime = (): string => {
  const date = new Date();
  date.setDate(date.getDate() + 1);

  const pad = (value: number): string => String(value).padStart(2, "0");

  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  ].join("T");
};

const submitForm = (): void => {
  const button = screen.getByRole("button", {
    name: "Analyze routes",
  });

  const form = button.closest("form");

  if (!form) {
    throw new Error("Route planning form was not found.");
  }

  // Dispatch directly so we can test the component's own validation,
  // independently of browser-native constraint validation.
  fireEvent.submit(form);
};

const getDepartureInput = (): HTMLInputElement => {
  const input = document.getElementById("departure-time");

  if (!(input instanceof HTMLInputElement)) {
    throw new Error("Departure date and time input was not found.");
  }

  return input;
};

describe("RoutePlanningForm", () => {
  const onSubmit = jest.fn<void, [RouteAnalysisRequest]>();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows an error when the origin is not selected", () => {
    render(
      <RoutePlanningForm onSubmit={onSubmit} isSubmitting={false} />
    );

    submitForm();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please select a valid origin from the suggestions."
    );

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows an error when the destination is not selected", () => {
    render(
      <RoutePlanningForm onSubmit={onSubmit} isSubmitting={false} />
    );

    fireEvent.click(screen.getByRole("button", { name: "Select Origin" }));

    submitForm();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please select a valid destination from the suggestions."
    );

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects identical origin and destination coordinates", () => {
    render(
      <RoutePlanningForm onSubmit={onSubmit} isSubmitting={false} />
    );

    fireEvent.click(screen.getByRole("button", { name: "Select Origin" }));

    fireEvent.click(
      screen.getByRole("button", {
        name: "Select same destination as origin",
      })
    );

    submitForm();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Origin and destination must be different locations."
    );

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects a departure date in the past", () => {
    render(
      <RoutePlanningForm onSubmit={onSubmit} isSubmitting={false} />
    );

    fireEvent.click(screen.getByRole("button", { name: "Select Origin" }));
    fireEvent.click(screen.getByRole("button", { name: "Select Destination" }));

    fireEvent.change(getDepartureInput(), {
      target: { value: "2000-01-01T10:00" },
    });

    fireEvent.change(screen.getByLabelText(/truck load weight/i), {
      target: { value: "35000" },
    });

    submitForm();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Departure date and time must be in the future."
    );

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects a truck load weight of zero", () => {
    render(
      <RoutePlanningForm onSubmit={onSubmit} isSubmitting={false} />
    );

    fireEvent.click(screen.getByRole("button", { name: "Select Origin" }));
    fireEvent.click(screen.getByRole("button", { name: "Select Destination" }));

    fireEvent.change(getDepartureInput(), {
      target: { value: createFutureDateTime() },
    });

    fireEvent.change(screen.getByLabelText(/truck load weight/i), {
      target: { value: "0" },
    });

    submitForm();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Truck load weight must be a positive whole number."
    );

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects a decimal truck load weight", () => {
    render(
      <RoutePlanningForm onSubmit={onSubmit} isSubmitting={false} />
    );

    fireEvent.click(screen.getByRole("button", { name: "Select Origin" }));
    fireEvent.click(screen.getByRole("button", { name: "Select Destination" }));

    fireEvent.change(getDepartureInput(), {
      target: { value: createFutureDateTime() },
    });

    fireEvent.change(screen.getByLabelText(/truck load weight/i), {
      target: { value: "35000.5" },
    });

    submitForm();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Truck load weight must be a positive whole number."
    );

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits the correctly structured route analysis request", () => {
    render(
      <RoutePlanningForm onSubmit={onSubmit} isSubmitting={false} />
    );

    const departureTime = createFutureDateTime();

    fireEvent.click(screen.getByRole("button", { name: "Select Origin" }));
    fireEvent.click(screen.getByRole("button", { name: "Select Destination" }));

    fireEvent.change(getDepartureInput(), {
      target: { value: departureTime },
    });

    fireEvent.change(screen.getByLabelText(/truck load weight/i), {
      target: { value: "35000" },
    });

    fireEvent.change(screen.getByLabelText("Weather sampling interval"), {
      target: { value: "50" },
    });

    submitForm();

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      origin: {
        name: "Lagos",
        latitude: 6.5244,
        longitude: 3.3792,
      },
      destination: {
        name: "Ibadan",
        latitude: 7.3775,
        longitude: 3.947,
      },
      departure_time: new Date(departureTime).toISOString(),
      load_weight_lbs: 35000,
      sampling_interval_miles: 50,
    });
  });

  it("rejects a departure date after December 31, 2030", () => {
    render(
      <RoutePlanningForm onSubmit={onSubmit} isSubmitting={false} />
    );

    fireEvent.click(screen.getByRole("button", { name: "Select Origin" }));
    fireEvent.click(screen.getByRole("button", { name: "Select Destination" }));

    fireEvent.change(getDepartureInput(), {
      target: { value: "2031-01-01T10:00" },
    });

    fireEvent.change(screen.getByLabelText(/truck load weight/i), {
      target: { value: "35000" },
    });

    submitForm();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Departure date and time cannot be later than December 31, 2030."
    );

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sets December 31, 2030 as the maximum departure date", () => {
    render(
      <RoutePlanningForm onSubmit={onSubmit} isSubmitting={false} />
    );

    expect(getDepartureInput()).toHaveAttribute(
      "max",
      "2030-12-31T23:59"
    );
  });
});
