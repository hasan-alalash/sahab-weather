import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import DeleteIcon from "@mui/icons-material/Delete";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import StarIcon from "@mui/icons-material/Star";

export default function FavoriteCities({
  favorites,
  currentCity,
  onSelect,
  onRemove,
  language,
  t,
}) {
  const direction = language === "ar" ? "rtl" : "ltr";
  const getCityKey = (city) => city.id ?? `${city.latitude}:${city.longitude}`;

  if (!favorites.length) {
    return null;
  }

  return (
    <Box
      dir={direction}
      className="favorite-cities-panel"
      sx={{
        mb: 3,
        p: {
          xs: 2,
          md: 2.5,
        },
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 4,
        bgcolor: "rgba(255, 255, 255, 0.035)",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          mb: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              display: "grid",
              placeItems: "center",
              borderRadius: 2.5,
              bgcolor: "rgba(245, 158, 11, 0.14)",
              color: "warning.main",
            }}
          >
            <StarIcon fontSize="small" />
          </Box>
          <Box>
            <Typography variant="subtitle1" fontWeight="bold">
              {t.favorites}
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {favorites.length}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box
        className="favorite-cities-scroller"
        sx={{
          display: "flex",
          gap: 1.5,
          minWidth: 0,
          overflowX: "auto",
          overflowY: "hidden",
          pb: 1,
          scrollbarWidth: "thin",
          scrollSnapType: "x mandatory",
        }}
      >
        {favorites.map((favorite) => {
          const key = getCityKey(favorite);
          const isCurrent = currentCity && getCityKey(currentCity) === key;

          return (
            <Box
              key={key}
              sx={{
                flex: {
                  xs: "0 0 235px",
                  sm: "0 0 250px",
                  md: "0 0 270px",
                },
                scrollSnapAlign: "start",
                display: "flex",
                alignItems: "center",
                gap: 1,
                minWidth: 0,
                p: 1,
                border: "1px solid",
                borderColor: isCurrent ? "primary.main" : "divider",
                borderRadius: 3,
                bgcolor: isCurrent ? "action.selected" : "background.paper",
                boxShadow: isCurrent
                  ? "0 8px 24px rgba(14, 165, 233, 0.14)"
                  : "none",
                transition:
                  "transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease",
                "&:hover": {
                  transform: "translateY(-3px)",
                  borderColor: "primary.main",
                  boxShadow: "0 10px 24px rgba(15, 23, 42, 0.12)",
                },
              }}
            >
              <Box
                component="button"
                type="button"
                onClick={() => onSelect(favorite)}
                aria-current={isCurrent ? "true" : undefined}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  flex: 1,
                  minWidth: 0,
                  border: 0,
                  bgcolor: "transparent",
                  color: "text.primary",
                  cursor: "pointer",
                  font: "inherit",
                  p: 0.5,
                  textAlign: "start",
                  "&:focus-visible": {
                    outline: "2px solid",
                    outlineColor: "primary.main",
                    outlineOffset: 2,
                  },
                }}
              >
                <LocationOnOutlinedIcon
                  sx={{ color: "primary.main", flexShrink: 0 }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" fontWeight="bold" noWrap>
                    {favorite.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    noWrap
                    sx={{ color: "text.secondary", display: "block" }}
                  >
                    {favorite.country || favorite.admin1 || ""}
                  </Typography>
                </Box>
              </Box>

              <IconButton
                size="small"
                onClick={() => onRemove(favorite)}
                aria-label={`${t.removeFavorite}: ${favorite.name}`}
                sx={{
                  flexShrink: 0,
                  color: "text.secondary",
                  "&:hover": { color: "error.main" },
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
