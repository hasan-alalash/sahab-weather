import { useCallback, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CssBaseline from "@mui/material/CssBaseline";

import { createTheme, ThemeProvider } from "@mui/material/styles";

import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import WbSunnyIcon from "@mui/icons-material/WbSunny";

import CitySearch from "./components/CitySearch";
import FavoriteCities from "./components/FavoriteCities";
import CurrentWeather from "./components/CurrentWeather";
import WeatherDetails from "./components/WeatherDetails";
import Forecast from "./components/Forecast";
import HourlyForecast from "./components/HourlyForecast";
import ScrollReveal from "./components/ScrollReveal";
import WeatherSkeleton from "./components/WeatherSkeleton";
import { convertTemperature as convertTemperatureValue } from "./utils/weatherUtils";

import {
  getCurrentLocation,
  getCityFromCoordinates,
} from "./services/locationService";

import { searchCity, getWeather } from "./services/weatherService";

import translations from "./i18n/translations";

function getCityKey(cityData) {
  return cityData.id ?? `${cityData.latitude}:${cityData.longitude}`;
}

function getServiceMessage(error, fallback, t) {
  if (error?.code === "RATE_LIMIT") {
    return t.rateLimitError;
  }

  if (error?.code === "INVALID_COORDINATES") {
    return t.invalidCoordinates;
  }

  if (error?.code === "INVALID_RESPONSE") {
    return t.invalidWeatherData;
  }

  return fallback;
}

export default function App() {
  // =========================
  // State
  // =========================

  const [city, setCity] = useState(null);
  const [weather, setWeather] = useState(null);

  const [unit, setUnit] = useState("celsius");

  const [mode, setMode] = useState(() => {
    return localStorage.getItem("themeMode") || "dark";
  });

  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("language") || "ar";
  });

  const [savedCityState] = useState(() => {
    const savedCity = localStorage.getItem("lastCity");

    if (!savedCity) {
      return { city: null, invalid: false };
    }

    try {
      return { city: JSON.parse(savedCity), invalid: false };
    } catch {
      return { city: null, invalid: true };
    }
  });

  const [searchResults, setSearchResults] = useState([]);

  const [loading, setLoading] = useState(false);

  const [locationLoading, setLocationLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [favorites, setFavorites] = useState(() => {
    try {
      const savedFavorites = JSON.parse(
        localStorage.getItem("favoriteCities") || "[]",
      );

      return Array.isArray(savedFavorites) ? savedFavorites : [];
    } catch {
      return [];
    }
  });

  const [error, setError] = useState(() =>
    savedCityState.invalid ? translations[language].savedCityError : "",
  );
  const searchRequestIdRef = useRef(0);
  const weatherRequestIdRef = useRef(0);
  const weatherAbortControllerRef = useRef(null);

  // =========================
  // Language
  // =========================

  const t = translations[language];

  const direction = language === "ar" ? "rtl" : "ltr";

  function toggleLanguage() {
    setLanguage((previousLanguage) =>
      previousLanguage === "ar" ? "en" : "ar",
    );
  }

  // =========================
  // Theme
  // =========================

  const theme = createTheme({
    direction,

    palette: {
      mode,

      background: {
        default: mode === "dark" ? "#0f172a" : "#f1f5f9",

        paper: mode === "dark" ? "#1e293b" : "#ffffff",
      },

      text: {
        primary: mode === "dark" ? "#ffffff" : "#0f172a",

        secondary: mode === "dark" ? "#94a3b8" : "#64748b",
      },

      divider: mode === "dark" ? "#334155" : "#e2e8f0",
    },

    typography: {
      fontFamily: '"Tajawal", "Noto Sans Arabic", "Segoe UI", sans-serif',
    },
  });

  // =========================
  // Effects
  // =========================

  // حفظ الثيم
  useEffect(() => {
    localStorage.setItem("themeMode", mode);
  }, [mode]);

  // حفظ اللغة
  useEffect(() => {
    localStorage.setItem("language", language);
    document.documentElement.setAttribute("lang", language);
    document.documentElement.setAttribute("dir", direction);
  }, [direction, language]);

  useEffect(() => {
    localStorage.setItem("favoriteCities", JSON.stringify(favorites));
  }, [favorites]);

  // =========================
  // Weather
  // =========================

  // جلب الطقس حسب إحداثيات المدينة
  const loadWeather = useCallback(
    async (cityData, options = {}) => {
      const silent = options.silent === true;
      const requestId = ++weatherRequestIdRef.current;

      weatherAbortControllerRef.current?.abort();
      const controller = new AbortController();
      weatherAbortControllerRef.current = controller;

      try {
        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError("");
        setSearchResults([]);

        const weatherData = await getWeather(
          cityData.latitude,
          cityData.longitude,
          controller.signal,
        );

        if (
          requestId !== weatherRequestIdRef.current ||
          controller.signal.aborted
        ) {
          return;
        }

        setCity(cityData);
        setWeather(weatherData);
        setLastUpdated(new Date());
      } catch (error) {
        if (
          error?.name === "AbortError" ||
          requestId !== weatherRequestIdRef.current
        ) {
          return;
        }

        setError(getServiceMessage(error, t.weatherError, t));
      } finally {
        if (requestId === weatherRequestIdRef.current) {
          if (silent) {
            setRefreshing(false);
          } else {
            setLoading(false);
          }
        }
      }
    },
    [t],
  );

  const loadWeatherRef = useRef(loadWeather);

  useEffect(() => {
    loadWeatherRef.current = loadWeather;
  }, [loadWeather]);

  useEffect(() => {
    return () => weatherAbortControllerRef.current?.abort();
  }, []);

  // استرجاع آخر مدينة بعد تثبيت دالة تحميل الطقس
  useEffect(() => {
    if (savedCityState.invalid) {
      localStorage.removeItem("lastCity");
      return;
    }

    if (savedCityState.city) {
      loadWeatherRef.current(savedCityState.city);
    }
  }, [savedCityState]);

  useEffect(() => {
    if (!city) {
      return undefined;
    }

    const refreshTimer = window.setInterval(
      () => {
        loadWeatherRef.current(city, { silent: true });
      },
      10 * 60 * 1000,
    );

    return () => window.clearInterval(refreshTimer);
  }, [city]);

  // =========================
  // Search
  // =========================

  // البحث عن المدن
  const handleSearch = useCallback(
    async (cityName, signal) => {
      const requestId = ++searchRequestIdRef.current;

      try {
        setLoading(true);
        setError("");
        setSearchResults([]);

        const results = await searchCity(cityName, language, signal);

        if (requestId !== searchRequestIdRef.current || signal.aborted) {
          return;
        }

        setSearchResults(results);
      } catch (error) {
        if (
          error.name === "AbortError" ||
          requestId !== searchRequestIdRef.current
        ) {
          return;
        }

        setError(getServiceMessage(error, t.searchError, t));
      } finally {
        if (requestId === searchRequestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [language, t],
  );

  // اختيار مدينة من نتائج البحث
  const handleSelectCity = useCallback(
    async (cityData) => {
      localStorage.setItem("lastCity", JSON.stringify(cityData));

      await loadWeather(cityData);
    },
    [loadWeather],
  );

  const toggleFavorite = useCallback((cityData) => {
    const cityKey = getCityKey(cityData);

    setFavorites((previousFavorites) => {
      const exists = previousFavorites.some(
        (favorite) => getCityKey(favorite) === cityKey,
      );

      if (exists) {
        return previousFavorites.filter(
          (favorite) => getCityKey(favorite) !== cityKey,
        );
      }

      return [...previousFavorites, cityData];
    });
  }, []);

  const removeFavorite = useCallback((cityData) => {
    const cityKey = getCityKey(cityData);

    setFavorites((previousFavorites) =>
      previousFavorites.filter((favorite) => getCityKey(favorite) !== cityKey),
    );
  }, []);

  const refreshWeather = useCallback(() => {
    if (city && !refreshing) {
      loadWeather(city, { silent: true });
    }
  }, [city, loadWeather, refreshing]);

  // =========================
  // Current Location
  // =========================

  const handleCurrentLocation = useCallback(async () => {
    try {
      setLocationLoading(true);
      setError("");
      setSearchResults([]);

      const location = await getCurrentLocation();

      const cityData = await getCityFromCoordinates(
        location.latitude,
        location.longitude,
        language,
      );

      await handleSelectCity(cityData);
    } catch (error) {
      if (error.code === 1) {
        setError(t.locationPermissionDenied);
      } else if (error.code === 2) {
        setError(t.locationUnavailable);
      } else if (error.code === 3) {
        setError(t.locationTimeout);
      } else if (error.code === "RATE_LIMIT") {
        setError(t.locationRateLimit);
      } else {
        setError(t.locationError);
      }
    } finally {
      setLocationLoading(false);
    }
  }, [handleSelectCity, language, t]);

  // =========================
  // Temperature
  // =========================

  // تحويل درجة الحرارة
  function convertTemperature(celsius) {
    return convertTemperatureValue(celsius, unit);
  }

  // =========================
  // Theme Toggle
  // =========================

  function toggleTheme() {
    setMode((previousMode) => (previousMode === "dark" ? "light" : "dark"));
  }

  // =========================
  // UI
  // =========================

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box
        dir={direction}
        className="weather-app-shell"
        sx={{
          minHeight: "100vh",
          width: "100%",
          boxSizing: "border-box",

          background:
            mode === "dark"
              ? "radial-gradient(circle at 10% 0%, rgba(14, 165, 233, 0.16), transparent 32%), radial-gradient(circle at 90% 20%, rgba(37, 99, 235, 0.14), transparent 28%), #08111f"
              : "radial-gradient(circle at 10% 0%, rgba(14, 165, 233, 0.12), transparent 32%), linear-gradient(180deg, #f7fbff 0%, #eef4f8 100%)",
          color: "text.primary",

          px: {
            xs: 1.5,
            md: 4,
          },

          py: {
            xs: 2,
            md: 4,
          },
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: 1100,
            mx: "auto",
            minWidth: 0,
            boxSizing: "border-box",
          }}
        >
          {/* =========================
              Header
          ========================= */}

          <ScrollReveal className="app-header">
            <Box
              sx={{
                display: "flex",

                flexDirection: {
                  xs: "column",
                  md: "row",
                },

                justifyContent: "space-between",

                alignItems: {
                  xs: "stretch",
                  md: "center",
                },

                gap: 3,
                mb: {
                  xs: 3,
                  md: 5,
                },

                width: "100%",
                minWidth: 0,
                boxSizing: "border-box",
              }}
            >
              {/* Title + Theme + Language */}

              <Box
                sx={{
                  minWidth: 0,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    mb: 1,
                    flexWrap: "wrap",
                  }}
                >
                  <Typography variant="h4" fontWeight="bold">
                    {t.appTitle}
                  </Typography>

                  {/* Theme Toggle */}

                  <IconButton
                    onClick={toggleTheme}
                    aria-label={t.themeLabel}
                    sx={{
                      color: "text.primary",
                      bgcolor: "action.hover",

                      "&:hover": {
                        bgcolor: "action.selected",
                      },
                    }}
                  >
                    {mode === "dark" ? (
                      <Brightness7Icon />
                    ) : (
                      <Brightness4Icon />
                    )}
                  </IconButton>

                  {/* Language Toggle */}

                  <Button
                    variant="outlined"
                    onClick={toggleLanguage}
                    sx={{
                      borderRadius: 2,
                      textTransform: "none",
                      minWidth: 90,
                    }}
                  >
                    {t.language}
                  </Button>
                </Box>

                <Typography
                  sx={{
                    color: "text.secondary",
                    mt: 1,
                  }}
                >
                  {t.subtitle}
                </Typography>
              </Box>

              {/* Temperature Unit */}

              <Box
                sx={{
                  display: "flex",
                  gap: 1,

                  alignSelf: {
                    xs: "flex-start",
                    md: "auto",
                  },
                }}
              >
                <Button
                  variant={unit === "celsius" ? "contained" : "outlined"}
                  onClick={() => setUnit("celsius")}
                >
                  °C
                </Button>

                <Button
                  variant={unit === "fahrenheit" ? "contained" : "outlined"}
                  onClick={() => setUnit("fahrenheit")}
                >
                  °F
                </Button>
              </Box>

              {/* City Search */}

              <CitySearch
                onSearch={handleSearch}
                loading={loading}
                locationLoading={locationLoading}
                results={searchResults}
                onSelectCity={handleSelectCity}
                onCurrentLocation={handleCurrentLocation}
                language={language}
                t={t}
              />
            </Box>
          </ScrollReveal>

          {favorites.length > 0 && (
            <ScrollReveal delay={40}>
              <FavoriteCities
                favorites={favorites}
                currentCity={city}
                onSelect={handleSelectCity}
                onRemove={removeFavorite}
                language={language}
                t={t}
              />
            </ScrollReveal>
          )}

          {/* =========================
              Error
          ========================= */}

          {error && (
            <ScrollReveal>
              <Alert
                severity="error"
                sx={{
                  mb: 3,
                }}
              >
                {error}
              </Alert>
            </ScrollReveal>
          )}

          {/* =========================
              Loading
          ========================= */}

          {loading && <WeatherSkeleton t={t} />}

          {/* =========================
              Weather Dashboard
          ========================= */}

          {!loading && weather && city && (
            <>
              {/* Current Weather */}

              <ScrollReveal>
                <CurrentWeather
                  city={city}
                  current={weather.current}
                  timezone={weather.timezone}
                  daily={weather.daily}
                  lastUpdated={lastUpdated}
                  refreshing={refreshing}
                  onRefresh={refreshWeather}
                  isFavorite={favorites.some(
                    (favorite) => getCityKey(favorite) === getCityKey(city),
                  )}
                  onToggleFavorite={() => toggleFavorite(city)}
                  convertTemperature={convertTemperature}
                  unit={unit}
                  language={language}
                  t={t}
                />
              </ScrollReveal>

              <ScrollReveal delay={80} className="section-block">
                <Box sx={{ mt: 4 }}>
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                      mb: 2,
                    }}
                  >
                    {t.hourlyForecast}
                  </Typography>

                  <HourlyForecast
                    hourly={weather.hourly}
                    currentTime={weather.current.time}
                    timezone={weather.timezone}
                    convertTemperature={convertTemperature}
                    unit={unit}
                    language={language}
                    t={t}
                  />
                </Box>
              </ScrollReveal>

              {/* Weather Details */}

              <ScrollReveal delay={160} className="section-block">
                <Box sx={{ mt: 3 }}>
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                      mb: 2,
                    }}
                  >
                    {t.weatherDetails}
                  </Typography>

                  <WeatherDetails
                    current={weather.current}
                    convertTemperature={convertTemperature}
                    unit={unit}
                    language={language}
                    t={t}
                  />
                </Box>
              </ScrollReveal>

              {/* Forecast */}

              <ScrollReveal delay={240} className="section-block">
                <Box sx={{ mt: 4 }}>
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                      mb: 2,
                    }}
                  >
                    {t.forecast}
                  </Typography>

                  <Forecast
                    daily={weather.daily}
                    convertTemperature={convertTemperature}
                    unit={unit}
                    language={language}
                    t={t}
                  />
                </Box>
              </ScrollReveal>
            </>
          )}

          {/* =========================
              Welcome
          ========================= */}

          {!loading && !weather && !error && searchResults.length === 0 && (
            <ScrollReveal>
              <Box
                sx={{
                  mt: 5,
                  p: 4,
                  borderRadius: 3,

                  bgcolor: "background.paper",

                  border: "1px solid",
                  borderColor: "divider",

                  width: "100%",
                  boxSizing: "border-box",
                }}
              >
                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 3,
                    bgcolor: "rgba(245, 158, 11, 0.14)",
                    color: "warning.main",
                    mb: 2,
                  }}
                >
                  <WbSunnyIcon />
                </Box>

                <Typography variant="h5">{t.welcome}</Typography>

                <Typography
                  sx={{
                    mt: 2,
                    color: "text.secondary",
                  }}
                >
                  {t.welcomeMessage}
                </Typography>

                <Typography
                  sx={{
                    mt: 1,
                    color: "text.secondary",
                    fontSize: 14,
                  }}
                >
                  {t.welcomeHint}
                </Typography>
              </Box>
            </ScrollReveal>
          )}

          <Box
            component="footer"
            sx={{
              mt: 6,
              pt: 2.5,
              pb: 1,
              borderTop: "1px solid",
              borderColor: "divider",
              textAlign: "center",
            }}
          >
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t.copyright}{" "}
              <Box
                component="span"
                sx={{ color: "text.primary", fontWeight: 700 }}
              >
                Eng.Hasan-Alalash
              </Box>
            </Typography>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
