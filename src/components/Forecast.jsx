import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import WeatherIcon from "./WeatherIcon";
import { getWeatherLabel } from "../utils/weatherUtils";

export default function Forecast({
  daily,
  convertTemperature,
  unit,
  language,
  t,
}) {
  const direction = language === "ar" ? "rtl" : "ltr";
  const locale = language === "ar" ? "ar" : "en-US";

  const forecastDays = daily.time.map((date, index) => ({
    date,
    code: daily.weather_code[index],
    max: convertTemperature(daily.temperature_2m_max[index]),
    min: convertTemperature(daily.temperature_2m_min[index]),
  }));

  return (
    <Box
      dir={direction}
      sx={{
        display: "grid",

        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          sm: "repeat(3, minmax(0, 1fr))",
          md: "repeat(5, minmax(0, 1fr))",
        },

        gap: 2,

        width: "100%",
        minWidth: 0,
      }}
    >
      {forecastDays.map((item) => {
        const weatherInfo = { label: getWeatherLabel(item.code, t) };

        const day = new Intl.DateTimeFormat(locale, {
          weekday: "short",
          timeZone: "UTC",
        }).format(new Date(`${item.date}T12:00:00Z`));

        return (
          <Box
            key={item.date}
            className="weather-card"
            sx={{
              minWidth: 0,
              width: "100%",
              boxSizing: "border-box",

              bgcolor: "background.paper",

              border: "1px solid",
              borderColor: "divider",

              borderRadius: 4,

              p: 2.5,

              textAlign: "center",

              overflow: "hidden",
              transition:
                "transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease",
              "&:hover": {
                transform: "translateY(-5px)",
                borderColor: "primary.main",
                boxShadow: "0 14px 30px rgba(15, 23, 42, 0.14)",
              },
            }}
          >
            {/* Day */}

            <Typography
              sx={{
                color: "text.secondary",
                overflowWrap: "anywhere",
              }}
            >
              {day}
            </Typography>

            {/* Weather Icon */}

            <Box
              sx={{
                fontSize: 36,
                my: 2,
              }}
            >
              <WeatherIcon code={item.code} sx={{ fontSize: "inherit" }} />
            </Box>

            {/* Weather Description */}

            <Typography
              sx={{
                color: "text.secondary",
                fontSize: 14,
                minHeight: 24,
                overflowWrap: "anywhere",
              }}
            >
              {weatherInfo.label}
            </Typography>

            {/* Maximum Temperature */}

            <Typography variant="h6" fontWeight="bold" sx={{ mt: 1 }}>
              {item.max}°{unit === "celsius" ? "C" : "F"}
            </Typography>

            {/* Minimum Temperature */}

            <Typography
              sx={{
                color: "text.secondary",
              }}
            >
              {item.min}°{unit === "celsius" ? "C" : "F"}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
