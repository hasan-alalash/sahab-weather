export function convertTemperature(celsius, unit = "celsius") {
  if (unit === "fahrenheit") {
    return Math.round((celsius * 9) / 5 + 32);
  }

  return Math.round(celsius);
}

export function getWeatherLabel(code, t) {
  if (code === 0) return t.clearSky;
  if ([1, 2].includes(code)) return t.partlyCloudy;
  if (code === 3) return t.cloudy;
  if ([45, 48].includes(code)) return t.foggy;
  if ([51, 53, 55, 56, 57].includes(code)) return t.drizzle;
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return t.rain;
  if ([71, 73, 75, 77, 85, 86].includes(code)) return t.snow;
  if ([95, 96, 99].includes(code)) return t.thunderstorm;
  return t.unknown;
}
