import { ServiceError, isAbortError } from "./serviceError";

const REVERSE_GEO_URL = "https://nominatim.openstreetmap.org/reverse";

function validateCoordinates(latitude, longitude) {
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
    throw new ServiceError("إحداثيات الموقع غير صالحة", "INVALID_COORDINATES");
  }

  return { latitude: numericLatitude, longitude: numericLongitude };
}

export function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new ServiceError("المتصفح لا يدعم تحديد الموقع", "UNSUPPORTED"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        try {
          resolve(
            validateCoordinates(
              position.coords.latitude,
              position.coords.longitude,
            ),
          );
        } catch (error) {
          reject(error);
        }
      },
      (error) => reject(error),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  });
}

export async function getCityFromCoordinates(
  latitude,
  longitude,
  language = "ar",
  signal,
) {
  try {
    const coordinates = validateCoordinates(latitude, longitude);
    const params = new URLSearchParams({
      lat: coordinates.latitude,
      lon: coordinates.longitude,
      format: "json",
      addressdetails: "1",
      "accept-language": language,
    });

    const response = await fetch(`${REVERSE_GEO_URL}?${params}`, { signal });

    if (response.status === 429 || response.status === 403) {
      throw new ServiceError(
        "خدمة تحديد اسم المدينة مشغولة مؤقتًا",
        "RATE_LIMIT",
      );
    }

    if (!response.ok) {
      throw new ServiceError("تعذر تحديد اسم المدينة", "GEOCODING_ERROR");
    }

    const data = await response.json();
    const address = data?.address;
    const cityName =
      address?.city ||
      address?.town ||
      address?.village ||
      address?.municipality;

    if (!cityName) {
      throw new ServiceError(
        "لم يتم العثور على اسم مدينة لهذا الموقع",
        "CITY_NOT_FOUND",
      );
    }

    return {
      name: cityName,
      country: address.country || "",
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
    };
  } catch (error) {
    if (isAbortError(error) || error instanceof ServiceError) {
      throw error;
    }

    throw new ServiceError(
      "تعذر الاتصال بخدمة تحديد الموقع",
      "NETWORK_ERROR",
      error,
    );
  }
}
