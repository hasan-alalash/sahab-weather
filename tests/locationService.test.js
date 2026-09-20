import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getCityFromCoordinates,
  getCurrentLocation,
} from "../src/services/locationService";

describe("location service", () => {
  beforeEach(() => {
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn(),
      },
    });
  });

  it("exposes browser permission errors", async () => {
    const locationError = { code: 1, message: "Permission denied" };
    navigator.geolocation.getCurrentPosition.mockImplementation(
      (_success, failure) => failure(locationError),
    );

    await expect(getCurrentLocation()).rejects.toEqual(locationError);
  });

  it("validates coordinates returned by the browser", async () => {
    navigator.geolocation.getCurrentPosition.mockImplementation((success) =>
      success({ coords: { latitude: 120, longitude: 36 } }),
    );

    await expect(getCurrentLocation()).rejects.toMatchObject({
      code: "INVALID_COORDINATES",
    });
  });

  it("rejects invalid reverse-geocoding coordinates", async () => {
    await expect(getCityFromCoordinates(-95, 36)).rejects.toMatchObject({
      code: "INVALID_COORDINATES",
    });
  });
});
