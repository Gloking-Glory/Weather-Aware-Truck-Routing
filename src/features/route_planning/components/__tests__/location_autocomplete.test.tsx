import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";

import { LocationAutocomplete } from "../location_autocomplete";

import { searchLocations } from "@/services/location_search_service";

import type { LocationSuggestion } from "@/features/route_planning/types/location";

jest.mock("@/services/location_search_service", () => ({
  searchLocations: jest.fn(),
}));

const mockedSearchLocations = jest.mocked(searchLocations);

const mockLocations: LocationSuggestion[] = [
  {
    id: "location-1",
    name: "Lagos, Nigeria",
    latitude: 6.5244,
    longitude: 3.3792,
  },
  {
    id: "location-2",
    name: "Lagos Island, Nigeria",
    latitude: 6.4541,
    longitude: 3.3947,
  },
];

describe("LocationAutocomplete", () => {
  const onChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("renders the input with its label and placeholder", () => {
    render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    expect(screen.getByRole("combobox", { name: "Origin" })).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Search for a location")
    ).toBeInTheDocument();

    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  it("does not search when fewer than three characters are entered", () => {
    render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole("combobox", { name: "Origin" }), {
      target: { value: "La" },
    });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  it("searches after the 400ms debounce period", async () => {
    mockedSearchLocations.mockResolvedValue(mockLocations);

    render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole("combobox", { name: "Origin" }), {
      target: { value: "Lagos" },
    });

    expect(mockedSearchLocations).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    expect(mockedSearchLocations).toHaveBeenCalledTimes(1);

    expect(mockedSearchLocations).toHaveBeenCalledWith(
      "Lagos",
      expect.any(AbortSignal)
    );

    await waitFor(() => {
      expect(screen.getByRole("listbox", {
        name: "Origin suggestions",
      })).toBeInTheDocument();
    });
  });

  it("displays returned location suggestions", async () => {
    mockedSearchLocations.mockResolvedValue(mockLocations);

    render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole("combobox", { name: "Origin" }), {
      target: { value: "Lagos" },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    expect(
      screen.getByRole("option", { name: "Lagos, Nigeria" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("option", { name: "Lagos Island, Nigeria" })
    ).toBeInTheDocument();
  });

  it("returns the selected location with its coordinates", async () => {
    mockedSearchLocations.mockResolvedValue(mockLocations);

    render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole("combobox", { name: "Origin" }), {
      target: { value: "Lagos" },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    fireEvent.click(
      screen.getByRole("option", { name: "Lagos, Nigeria" })
    );

    expect(onChange).toHaveBeenCalledTimes(1);

    expect(onChange).toHaveBeenCalledWith({
      name: "Lagos, Nigeria",
      latitude: 6.5244,
      longitude: 3.3792,
    });

    expect(screen.getByRole("combobox", { name: "Origin" })).toHaveValue(
      "Lagos, Nigeria"
    );

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
