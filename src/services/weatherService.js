import { ServiceError, isAbortError } from "./serviceError";

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";

export async function searchCity(city, language, signal) {
  try {
    if (!city?.trim()) {
      return [];
    }

    const url = `${GEO_URL}?name=${encodeURIComponent(
      city,
    )}&count=10&language=${language}&format=json`;

    const response = await fetch(url, { signal });

    if (response.status === 429) {
      throw new ServiceError("تم تجاوز حد البحث مؤقتًا", "RATE_LIMIT");
    }

    if (!response.ok) {
      throw new ServiceError("تعذر البحث عن المدينة", "GEOCODING_ERROR");
    }

    const data = await response.json();

    if (!Array.isArray(data.results)) {
      throw new ServiceError("استجابة البحث غير صالحة", "INVALID_RESPONSE");
    }

    return data.results.filter(
      (result) =>
        result &&
        result.id &&
        typeof result.name === "string" &&
        Number.isFinite(Number(result.latitude)) &&
        Number.isFinite(Number(result.longitude)),
    );
  } catch (error) {
    if (isAbortError(error) || error instanceof ServiceError) {
      throw error;
    }

    throw new ServiceError("تعذر الاتصال بخدمة البحث", "NETWORK_ERROR", error);
  }
}

const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

export async function getWeather(latitude, longitude, signal) {
  try {
    const numericLatitude = Number(latitude);
    const numericLongitude = Number(longitude);

    if (
      !Number.isFinite(numericLatitude) ||
      numericLatitude < -90 ||
      numericLatitude > 90 ||
      !Number.isFinite(numericLongitude) ||
      numericLongitude < -180 ||
      numericLongitude > 180
    ) {
      throw new ServiceError(
        "إحداثيات الموقع غير صالحة",
        "INVALID_COORDINATES",
      );
    }

    const params = new URLSearchParams({
      latitude: numericLatitude,
      longitude: numericLongitude,
      current: [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "is_day",
        "precipitation",
        "weather_code",
        "wind_speed_10m",
        "pressure_msl",
      ].join(","),
      hourly: [
        "temperature_2m",
        "weather_code",
        "precipitation_probability",
      ].join(","),
      daily: [
        "weather_code",
        "temperature_2m_max",
        "temperature_2m_min",
        "sunrise",
        "sunset",
      ].join(","),
      timezone: "auto",
      forecast_days: "5",
    });

    const response = await fetch(`${WEATHER_URL}?${params}`, { signal });

    if (response.status === 429) {
      throw new ServiceError("تم تجاوز حد طلبات الطقس مؤقتًا", "RATE_LIMIT");
    }

    if (!response.ok) {
      throw new ServiceError("تعذر جلب بيانات الطقس", "WEATHER_ERROR");
    }

    const data = await response.json();
    const hasValidForecast =
      data?.current &&
      data?.hourly &&
      data?.daily &&
      Array.isArray(data.hourly.time) &&
      Array.isArray(data.hourly.temperature_2m) &&
      Array.isArray(data.hourly.weather_code) &&
      Array.isArray(data.daily.time) &&
      Array.isArray(data.daily.temperature_2m_max) &&
      Array.isArray(data.daily.temperature_2m_min);

    if (!hasValidForecast) {
      throw new ServiceError("بيانات الطقس غير مكتملة", "INVALID_RESPONSE");
    }

    return data;
  } catch (error) {
    if (isAbortError(error) || error instanceof ServiceError) {
      throw error;
    }

    throw new ServiceError("تعذر الاتصال بخدمة الطقس", "NETWORK_ERROR", error);
  }
}
