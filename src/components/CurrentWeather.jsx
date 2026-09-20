import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import RefreshIcon from "@mui/icons-material/Refresh";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import StarIcon from "@mui/icons-material/Star";
import WeatherIcon from "./WeatherIcon";
import { getWeatherLabel } from "../utils/weatherUtils";

function formatLocalApiTime(value, locale, options) {
  if (!value) {
    return "--";
  }

  const date = new Date(`${value}:00Z`);

  return new Intl.DateTimeFormat(locale, {
    ...options,
    timeZone: "UTC",
  }).format(date);
}

export default function CurrentWeather({
  city,
  current,
  convertTemperature,
  timezone,
  daily,
  lastUpdated,
  refreshing,
  onRefresh,
  isFavorite,
  onToggleFavorite,
  unit,
  language,
  t,
}) {
  const weatherInfo = { label: getWeatherLabel(current.weather_code, t) };

  // تحديد لغة عرض التاريخ
  const locale = language === "ar" ? "ar" : "en-US";

  const date = formatLocalApiTime(current.time, locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const localTime = formatLocalApiTime(current.time, locale, {
    hour: "numeric",
    minute: "2-digit",
  });

  const lastUpdatedTime = lastUpdated
    ? lastUpdated.toLocaleTimeString(locale, {
        hour: "numeric",
        minute: "2-digit",
      })
    : "--";

  const sunrise = formatLocalApiTime(daily?.sunrise?.[0], locale, {
    hour: "numeric",
    minute: "2-digit",
  });

  const sunset = formatLocalApiTime(daily?.sunset?.[0], locale, {
    hour: "numeric",
    minute: "2-digit",
  });

  const isDay = current.is_day === 1;

  const direction = language === "ar" ? "rtl" : "ltr";

  return (
    <Box
      dir={direction}
      className="current-weather-panel"
      sx={{
        width: "100%",
        minWidth: 0,
        minHeight: {
          xs: 330,
          md: 280,
        },

        boxSizing: "border-box",

        p: {
          xs: 3,
          md: 4,
        },

        borderRadius: {
          xs: 4,
          md: 5,
        },

        color: "white",

        background:
          "linear-gradient(135deg, #0ea5e9 0%, #2563eb 48%, #1e3a8a 100%)",
        boxShadow: "0 24px 55px rgba(30, 64, 175, 0.28)",
        position: "relative",

        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",

        gap: 3,

        border: "1px solid rgba(255, 255, 255, 0.16)",

        overflow: "hidden",
        "&::after": {
          content: '""',
          position: "absolute",
          width: 240,
          height: 240,
          borderRadius: "50%",
          background: "rgba(255, 255, 255, 0.1)",
          top: -120,
          insetInlineEnd: -70,
          pointerEvents: "none",
        },
      }}
    >
      {/* City Information */}

      <Box
        sx={{
          position: "relative",
          minWidth: 0,
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h5"
              fontWeight="bold"
              sx={{ overflowWrap: "anywhere" }}
            >
              {city.name}, {city.country}
            </Typography>

            <Typography sx={{ mt: 1, opacity: 0.8 }}>{date}</Typography>
          </Box>

          <Box sx={{ display: "flex", flexShrink: 0 }}>
            <IconButton
              onClick={onToggleFavorite}
              aria-label={isFavorite ? t.removeFavorite : t.addFavorite}
              sx={{ color: "white" }}
            >
              {isFavorite ? <StarIcon /> : <StarBorderIcon />}
            </IconButton>
            <IconButton
              onClick={onRefresh}
              disabled={refreshing}
              aria-label={t.refresh}
              sx={{ color: "white" }}
            >
              <RefreshIcon className={refreshing ? "is-refreshing" : ""} />
            </IconButton>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2 }}>
          <Typography variant="body2" sx={{ opacity: 0.86 }}>
            {t.localTime}: {localTime}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.65 }}>
            {timezone}
          </Typography>
        </Box>
      </Box>

      {/* Temperature + Weather */}

      <Box
        sx={{
          display: "flex",

          justifyContent: "space-between",
          alignItems: "center",

          flexWrap: "wrap",

          gap: 2,

          minWidth: 0,
        }}
      >
        {/* Temperature */}

        <Box
          sx={{
            minWidth: 0,
          }}
        >
          <Typography
            sx={{
              fontSize: {
                xs: 56,
                sm: 64,
                md: 80,
              },

              fontWeight: 700,

              lineHeight: 1,

              whiteSpace: "nowrap",
            }}
          >
            {convertTemperature(current.temperature_2m)}
            {unit === "celsius" ? "°C" : "°F"}
          </Typography>

          <Typography
            sx={{
              mt: 1,
            }}
          >
            {weatherInfo.label} · {isDay ? t.day : t.night}
          </Typography>
        </Box>

        {/* Weather Icon */}

        <Box
          sx={{
            fontSize: {
              xs: 60,
              sm: 75,
              md: 90,
            },

            lineHeight: 1,

            flexShrink: 0,
          }}
        >
          <WeatherIcon
            code={current.weather_code}
            isDay={isDay}
            sx={{ fontSize: "inherit" }}
          />
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 1,
          p: 1.5,
          borderRadius: 3,
          bgcolor: "rgba(2, 6, 23, 0.2)",
        }}
      >
        <Box>
          <Typography variant="caption" sx={{ opacity: 0.7 }}>
            {t.sunrise}
          </Typography>
          <Typography fontWeight="bold">{sunrise}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ opacity: 0.7 }}>
            {t.sunset}
          </Typography>
          <Typography fontWeight="bold">{sunset}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ opacity: 0.7 }}>
            {t.lastUpdated}
          </Typography>
          <Typography fontWeight="bold">{lastUpdatedTime}</Typography>
        </Box>
      </Box>
    </Box>
  );
}
