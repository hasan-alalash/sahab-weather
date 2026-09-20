import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import CitySearch from "../src/components/CitySearch";

const translations = {
  searchPlaceholder: "Search for a city",
  clearSearch: "Clear search",
  currentLocation: "My location",
  locating: "Locating...",
  loading: "Loading...",
  noCityFound: "City not found",
};

describe("CitySearch", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows a clear empty state after a search returns no results", () => {
    vi.useFakeTimers();

    render(
      <CitySearch
        onSearch={vi.fn()}
        loading={false}
        results={[]}
        locationLoading={false}
        onSelectCity={vi.fn()}
        onCurrentLocation={vi.fn()}
        language="en"
        t={translations}
      />,
    );

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "not-a-real-city" },
    });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(screen.getByText("City not found")).toBeInTheDocument();
  });
});
