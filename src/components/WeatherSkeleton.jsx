import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";

function SkeletonCard() {
  return (
    <Box
      sx={{
        minWidth: 0,
        p: 2,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        bgcolor: "background.paper",
      }}
    >
      <Skeleton variant="text" width="55%" />
      <Skeleton
        variant="circular"
        width={42}
        height={42}
        sx={{ my: 2, mx: "auto" }}
      />
      <Skeleton variant="text" />
      <Skeleton variant="text" width="65%" />
    </Box>
  );
}

export default function WeatherSkeleton({ t }) {
  return (
    <Box aria-label={t?.loading || "Loading weather"} sx={{ width: "100%" }}>
      <Box
        sx={{
          minHeight: { xs: 330, md: 280 },
          p: { xs: 3, md: 4 },
          borderRadius: { xs: 4, md: 5 },
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Skeleton variant="text" width="38%" height={38} />
        <Skeleton variant="text" width="25%" />
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mt: 5,
          }}
        >
          <Skeleton variant="text" width="32%" height={88} />
          <Skeleton variant="circular" width={84} height={84} />
        </Box>
      </Box>

      <Box sx={{ mt: 4 }}>
        <Skeleton variant="text" width="180px" height={34} sx={{ mb: 1 }} />
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              md: "repeat(4, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          {[1, 2, 3, 4].map((item) => (
            <SkeletonCard key={item} />
          ))}
        </Box>
      </Box>

      <Box
        sx={{
          mt: 3,
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            md: "repeat(4, minmax(0, 1fr))",
          },
          gap: 2,
        }}
      >
        {[1, 2, 3, 4].map((item) => (
          <SkeletonCard key={item} />
        ))}
      </Box>
    </Box>
  );
}
