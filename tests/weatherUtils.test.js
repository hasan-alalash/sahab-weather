import { describe, expect, it } from "vitest";
import { convertTemperature, getWeatherLabel } from "../src/utils/weatherUtils";

const translations = {
  clearSky: "Clear sky",
  partlyCloudy: "Partly cloudy",
  cloudy: "Overcast",
  foggy: "Foggy",
  drizzle: "Drizzle",
  rain: "Rain",
  snow: "Snow",
  thunderstorm: "Thunderstorm",
  unknown: "Unknown",
};

describe("weather utilities", () => {
  it("converts Celsius to Fahrenheit", () => {
    expect(convertTemperature(0, "fahrenheit")).toBe(32);
    expect(convertTemperature(25, "fahrenheit")).toBe(77);
  });

  it("rounds Celsius values", () => {
    expect(convertTemperature(21.6, "celsius")).toBe(22);
  });

  it("translates Open-Meteo weather codes", () => {
    expect(getWeatherLabel(0, translations)).toBe("Clear sky");
    expect(getWeatherLabel(3, translations)).toBe("Overcast");
    expect(getWeatherLabel(63, translations)).toBe("Rain");
    expect(getWeatherLabel(75, translations)).toBe("Snow");
    expect(getWeatherLabel(999, translations)).toBe("Unknown");
  });
});
