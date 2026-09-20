import { useState } from "react";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import WeatherIcon from "./WeatherIcon";
import { getWeatherLabel } from "../utils/weatherUtils";

export default function HourlyForecast({
  hourly,
  currentTime,
  timezone,
  convertTemperature,
  unit,
  language,
  t,
}) {
  const direction = language === "ar" ? "rtl" : "ltr";
  const locale = language === "ar" ? "ar" : "en-US";

  const firstHourIndex = Math.max(
    hourly.time.findIndex((time) => time >= currentTime),
    0,
  );

  const forecastHours = hourly.time
    .slice(firstHourIndex, firstHourIndex + 24)
    .map((time, index) => {
      const dataIndex = firstHourIndex + index;

      return {
        time,
        code: hourly.weather_code[dataIndex],
        temperature: hourly.temperature_2m[dataIndex],
        precipitationProbability: hourly.precipitation_probability[dataIndex],
      };
    });

  const [selectedTime, setSelectedTime] = useState(
    forecastHours[0]?.time || null,
  );

  return (
    <Box
      dir={direction}
      className="hourly-scroller"
      sx={{
        display: "flex",
        gap: 2,
        width: "100%",
        overflowX: "auto",
        pb: 1,
        scrollbarWidth: "thin",
        scrollSnapType: "x mandatory",
        WebkitOverflowScrolling: "touch",
      }}
    >
      {forecastHours.map((item, index) => {
        const weatherInfo = { label: getWeatherLabel(item.code, t) };
        const isSelected = selectedTime === item.time;
        const isCurrent = index === 0;
        const time = new Date(`${item.time}:00`).toLocaleTimeString(locale, {
          hour: "numeric",
          minute: "2-digit",
          timeZone: timezone,
        });

        return (
          <Box
            key={item.time}
            component="button"
            type="button"
            aria-label={`${time}: ${weatherInfo.label}`}
            aria-pressed={isSelected}
            onClick={() => setSelectedTime(item.time)}
            className={`weather-card hourly-card ${isSelected ? "is-selected" : ""}`}
            sx={{
              flex: "0 0 132px",
              scrollSnapAlign: "start",
              minHeight: 190,
              p: 2,
              textAlign: "center",
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: isSelected ? "primary.main" : "divider",
              borderRadius: 3,
              color: "text.primary",
              cursor: "pointer",
              font: "inherit",
              outline: "none",
              position: "relative",
              textTransform: "none",
              background: isSelected
                ? "linear-gradient(160deg, rgba(14, 165, 233, 0.18), rgba(37, 99, 235, 0.06))"
                : undefined,
              boxShadow: isSelected
                ? "0 14px 30px rgba(37, 99, 235, 0.18)"
                : "0 8px 20px rgba(15, 23, 42, 0.06)",
              transition:
                "transform 260ms ease, border-color 260ms ease, box-shadow 260ms ease, background 260ms ease",
              "&:hover": {
                transform: "translateY(-8px)",
                borderColor: "primary.main",
                boxShadow: "0 14px 30px rgba(15, 23, 42, 0.14)",
              },
              "&:focus-visible": {
                boxShadow: "0 0 0 3px rgba(14, 165, 233, 0.35)",
              },
            }}
          >
            {isCurrent && (
              <Typography
                variant="caption"
                sx={{
                  position: "absolute",
                  top: 8,
                  insetInlineEnd: 10,
                  color: "primary.main",
                  fontWeight: 700,
                }}
              >
                {t.now}
              </Typography>
            )}

            <Typography fontWeight="bold" sx={{ pt: isCurrent ? 1.5 : 0 }}>
              {time}
            </Typography>

            <Box className="hourly-weather-icon" sx={{ fontSize: 34, my: 1.5 }}>
              <WeatherIcon code={item.code} sx={{ fontSize: "inherit" }} />
            </Box>

            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                minHeight: 40,
                overflowWrap: "anywhere",
              }}
            >
              {weatherInfo.label}
            </Typography>

            <Typography variant="h6" fontWeight="bold" sx={{ mt: 1 }}>
              {convertTemperature(item.temperature)}
              {unit === "celsius" ? "°C" : "°F"}
            </Typography>

            <Typography
              variant="body2"
              sx={{ color: "text.secondary", mt: 0.5 }}
            >
              {t.precipitationProbability}: {item.precipitationProbability ?? 0}
              %
            </Typography>

            <Box
              aria-hidden="true"
              sx={{
                height: 4,
                mt: 1.5,
                borderRadius: 99,
                bgcolor: "action.hover",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  width: `${item.precipitationProbability ?? 0}%`,
                  height: "100%",
                  borderRadius: 99,
                  bgcolor: "info.main",
                  transition: "width 500ms ease",
                }}
              />
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
