import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import AirIcon from "@mui/icons-material/Air";
import DeviceThermostatIcon from "@mui/icons-material/DeviceThermostat";
import SpeedIcon from "@mui/icons-material/Speed";

export default function WeatherDetails({
  current,
  unit,
  convertTemperature,
  language,
  t,
}) {
  const direction = language === "ar" ? "rtl" : "ltr";

  const details = [
    {
      label: t.humidity,
      value: `${current.relative_humidity_2m}%`,
      Icon: WaterDropIcon,
      color: "#38bdf8",
    },
    {
      label: t.windSpeed,
      value: `${current.wind_speed_10m} ${t.windUnit}`,
      Icon: AirIcon,
      color: "#34d399",
    },
    {
      label: t.feelsLike,
      value: `${convertTemperature(
        current.apparent_temperature,
      )}°${unit === "celsius" ? "C" : "F"}`,
      Icon: DeviceThermostatIcon,
      color: "#fb923c",
    },
    {
      label: t.pressure,
      value: `${Math.round(current.pressure_msl)} ${t.pressureUnit}`,
      Icon: SpeedIcon,
      color: "#a78bfa",
    },
  ];

  return (
    <Box
      dir={direction}
      sx={{
        display: "grid",

        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          sm: "repeat(4, minmax(0, 1fr))",
        },

        gap: 2,

        width: "100%",
        minWidth: 0,
      }}
    >
      {details.map((detail) => (
        <Box
          key={detail.label}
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
          {/* Icon */}

          <Box
            sx={{
              color: detail.color,
              display: "flex",
              fontSize: 28,
            }}
          >
            <detail.Icon fontSize="inherit" />
          </Box>

          {/* Label */}

          <Typography
            sx={{
              color: "text.secondary",
              mt: 1,
              overflowWrap: "anywhere",
              textAlign: direction === "rtl" ? "right" : "left",
            }}
          >
            {detail.label}
          </Typography>

          {/* Value */}

          <Typography
            variant="h6"
            fontWeight="bold"
            sx={{
              mt: 0.5,
              overflowWrap: "anywhere",
              textAlign: direction === "rtl" ? "right" : "left",
            }}
          >
            {detail.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
