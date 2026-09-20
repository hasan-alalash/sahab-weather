import WbSunnyIcon from "@mui/icons-material/WbSunny";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import CloudIcon from "@mui/icons-material/Cloud";
import WbCloudyIcon from "@mui/icons-material/WbCloudy";
import BlurOnIcon from "@mui/icons-material/BlurOn";
import GrainIcon from "@mui/icons-material/Grain";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import ThunderstormIcon from "@mui/icons-material/Thunderstorm";
import WaterDropIcon from "@mui/icons-material/WaterDrop";

const iconByCode = {
  clear: WbSunnyIcon,
  night: DarkModeIcon,
  cloudy: CloudIcon,
  partlyCloudy: WbCloudyIcon,
  fog: BlurOnIcon,
  drizzle: GrainIcon,
  rain: GrainIcon,
  snow: AcUnitIcon,
  storm: ThunderstormIcon,
  unknown: WaterDropIcon,
};

const colorByType = {
  clear: "#fbbf24",
  night: "#c4b5fd",
  cloudy: "#94a3b8",
  partlyCloudy: "#fbbf24",
  fog: "#cbd5e1",
  drizzle: "#38bdf8",
  rain: "#0ea5e9",
  snow: "#bae6fd",
  storm: "#a78bfa",
  unknown: "#fb7185",
};

function getWeatherType(code, isDay) {
  if (code === 0) return isDay === false ? "night" : "clear";
  if ([1, 2].includes(code)) return "partlyCloudy";
  if (code === 3) return "cloudy";
  if ([45, 48].includes(code)) return "fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([95, 96, 99].includes(code)) return "storm";
  return "unknown";
}

export default function WeatherIcon({ code, isDay, sx }) {
  const type = getWeatherType(code, isDay);
  const Icon = iconByCode[type];

  return (
    <Icon
      aria-hidden="true"
      sx={{
        ...sx,
        color: colorByType[type],
        filter: "drop-shadow(0 5px 9px rgba(15, 23, 42, 0.2))",
      }}
    />
  );
}
