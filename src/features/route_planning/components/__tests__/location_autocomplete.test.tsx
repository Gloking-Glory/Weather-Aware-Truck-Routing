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

    it("navigates suggestions with ArrowDown and wraps to the first suggestion", async () => {
    mockedSearchLocations.mockResolvedValue(mockLocations);

    render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "Origin" });

    fireEvent.change(input, {
      target: { value: "Lagos" },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    const options = screen.getAllByRole("option");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options[0]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options[1]).toHaveAttribute("aria-selected", "true");

    // Moving down from the last suggestion returns to the first.
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options[0]).toHaveAttribute("aria-selected", "true");
  });

  it("wraps to the last suggestion when ArrowUp is pressed before selecting one", async () => {
    mockedSearchLocations.mockResolvedValue(mockLocations);

    render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "Origin" });

    fireEvent.change(input, {
      target: { value: "Lagos" },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    const options = screen.getAllByRole("option");

    fireEvent.keyDown(input, { key: "ArrowUp" });

    expect(options[1]).toHaveAttribute("aria-selected", "true");
  });

  it("selects the active suggestion when Enter is pressed", async () => {
    mockedSearchLocations.mockResolvedValue(mockLocations);

    render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "Origin" });

    fireEvent.change(input, {
      target: { value: "Lagos" },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onChange).toHaveBeenCalledWith({
      name: "Lagos, Nigeria",
      latitude: 6.5244,
      longitude: 3.3792,
    });

    expect(input).toHaveValue("Lagos, Nigeria");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes suggestions when Escape is pressed", async () => {
    mockedSearchLocations.mockResolvedValue(mockLocations);

    render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "Origin" });

    fireEvent.change(input, {
      target: { value: "Lagos" },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    expect(screen.getByRole("listbox")).toBeInTheDocument();

    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Escape" });

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

    it("displays the error message when location search fails", async () => {
    mockedSearchLocations.mockRejectedValue(
      new Error("Network error")
    );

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

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Network error"
    );
  });

  it("displays a fallback message when search rejects with a non-Error value", async () => {
    mockedSearchLocations.mockRejectedValue("Unexpected failure");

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

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to search locations."
    );
  });

  it("displays a message when no locations are found", async () => {
    mockedSearchLocations.mockResolvedValue([]);

    render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole("combobox", { name: "Origin" }), {
      target: { value: "Unknown place" },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    expect(await screen.findByText("No locations found.")).toBeInTheDocument();
  });

    it("clears the selected location when the input is edited", async () => {
    mockedSearchLocations.mockResolvedValue(mockLocations);

    const { rerender } = render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "Origin" });

    fireEvent.change(input, {
      target: { value: "Lagos" },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    fireEvent.click(
      screen.getByRole("option", { name: "Lagos, Nigeria" })
    );

    expect(onChange).toHaveBeenCalledWith({
      name: "Lagos, Nigeria",
      latitude: 6.5244,
      longitude: 3.3792,
    });

    rerender(
      <LocationAutocomplete
        label="Origin"
        value={{
          name: "Lagos, Nigeria",
          latitude: 6.5244,
          longitude: 3.3792,
        }}
        onChange={onChange}
      />
    );

    fireEvent.change(input, {
      target: { value: "Abuja" },
    });

    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("reopens suggestions when the input receives focus", async () => {
    mockedSearchLocations.mockResolvedValue(mockLocations);

    render(
      <LocationAutocomplete
        label="Origin"
        value={null}
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "Origin" });

    fireEvent.change(input, {
      target: { value: "Lagos" },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    fireEvent.keyDown(input, { key: "Escape" });

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    fireEvent.focus(input);

    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("closes suggestions when the user clicks outside the component", async () => {
    mockedSearchLocations.mockResolvedValue(mockLocations);

    render(
      <>
        <LocationAutocomplete
          label="Origin"
          value={null}
          onChange={onChange}
        />
        <button type="button">Outside</button>
      </>
    );

    fireEvent.change(screen.getByRole("combobox", { name: "Origin" }), {
      target: { value: "Lagos" },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    expect(screen.getByRole("listbox")).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByRole("button", { name: "Outside" }));

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
