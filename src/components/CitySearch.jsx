import { useEffect, useRef, useState } from "react";

import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import ClearIcon from "@mui/icons-material/Clear";

export default function CitySearch({
  onSearch,
  loading,
  results,
  locationLoading,
  onSelectCity,
  onCurrentLocation,
  language,
  t,
}) {
  // =========================
  // State
  // =========================

  const [city, setCity] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  // =========================
  // Refs
  // =========================

  const searchRef = useRef(null);
  const abortControllerRef = useRef(null);
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  // تحديد اتجاه النص حسب اللغة
  const direction = language === "ar" ? "rtl" : "ltr";

  // =========================
  // Search
  // =========================

  // البحث مع Debounce + AbortController
  useEffect(() => {
    if (!city.trim()) {
      return;
    }

    const timer = setTimeout(() => {
      // إلغاء الطلب السابق
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // إنشاء Controller جديد
      const controller = new AbortController();

      abortControllerRef.current = controller;

      setHasSearched(true);
      onSearchRef.current(city.trim(), controller.signal);
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [city, language]);

  // تنظيف AbortController عند إزالة المكون
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // =========================
  // Submit
  // =========================

  function handleSearch(event) {
    event.preventDefault();

    if (!city.trim() || loading) {
      return;
    }

    setShowResults(true);
  }

  function handleCityChange(event) {
    const value = event.target.value;

    setCity(value);
    setHighlightedIndex(-1);
    setHasSearched(false);
    setShowResults(Boolean(value.trim()));
  }

  function clearSearch() {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setCity("");
    setShowResults(false);
    setHasSearched(false);
    setHighlightedIndex(-1);
  }

  function selectResult(result) {
    setShowResults(false);
    setHasSearched(false);
    setHighlightedIndex(-1);
    onSelectCity(result);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      setShowResults(false);
      setHighlightedIndex(-1);
      return;
    }

    if (!results.length) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setShowResults(true);
      setHighlightedIndex((index) => (index + 1) % results.length);
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setShowResults(true);
      setHighlightedIndex((index) =>
        index <= 0 ? results.length - 1 : index - 1,
      );
    }

    if (event.key === "Enter" && highlightedIndex >= 0) {
      event.preventDefault();
      selectResult(results[highlightedIndex]);
    }
  }

  // =========================
  // Outside Click
  // =========================

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // =========================
  // UI
  // =========================

  return (
    <Box
      ref={searchRef}
      component="form"
      onSubmit={handleSearch}
      dir={direction}
      sx={{
        width: "100%",
        maxWidth: 600,
        minWidth: 0,
        position: "relative",
        boxSizing: "border-box",
      }}
    >
      {/* Search Controls */}

      <Box
        sx={{
          display: "flex",
          flexDirection: {
            xs: "column",
            sm: "row",
          },
          gap: 1.5,
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
        }}
      >
        {/* Search Input */}

        <TextField
          fullWidth
          value={city}
          onChange={handleCityChange}
          onKeyDown={handleKeyDown}
          placeholder={t.searchPlaceholder}
          slotProps={{
            htmlInput: {
              role: "combobox",
              "aria-expanded": showResults,
              "aria-controls": "city-search-results",
              "aria-autocomplete": "list",
            },
            input: {
              endAdornment: city && (
                <InputAdornment position="end">
                  <IconButton
                    type="button"
                    onClick={clearSearch}
                    aria-label={t.clearSearch}
                    edge="end"
                    size="small"
                  >
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
          sx={{
            width: "100%",
            minWidth: 0,
            boxSizing: "border-box",

            "& .MuiOutlinedInput-root": {
              width: "100%",
              minWidth: 0,
              boxSizing: "border-box",
              color: "text.primary",
              borderRadius: 3,
              bgcolor: "background.paper",

              "& fieldset": {
                borderColor: "divider",
              },

              "&:hover fieldset": {
                borderColor: "text.secondary",
              },

              "&.Mui-focused fieldset": {
                borderColor: "primary.main",
              },
            },

            "& .MuiInputBase-input": {
              textAlign: direction === "rtl" ? "right" : "left",
              minWidth: 0,
            },

            "& .MuiInputBase-input::placeholder": {
              textAlign: direction === "rtl" ? "right" : "left",
              opacity: 1,
              color: "text.secondary",
            },
          }}
        />

        {/* Search Button */}

        {/* <Button
          type="submit"
          variant="contained"
          disabled={loading || !city.trim()}
          sx={{
            px: 3,
            borderRadius: 3,
            textTransform: "none",
            whiteSpace: "nowrap",
            flexShrink: 0,

            width: {
              xs: "100%",
              sm: "auto",
            },
          }}
        >
        بحث
          {loading ? t.loading : t.search}
        </Button> */}

        {/* Current Location Button */}

        <Button
          type="button"
          variant="outlined"
          onClick={onCurrentLocation}
          disabled={loading || locationLoading}
          sx={{
            px: 3,
            borderRadius: 3,
            textTransform: "none",
            whiteSpace: "nowrap",
            flexShrink: 0,

            width: {
              xs: "100%",
              sm: "auto",
            },
          }}
        >
          {locationLoading ? `📍 ${t.locating}` : `📍 ${t.currentLocation}`}
        </Button>
      </Box>

      {/* Search Results */}

      {showResults && (loading || results.length > 0 || hasSearched) && (
        <Paper
          id="city-search-results"
          role="listbox"
          sx={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            right: 0,
            width: "100%",
            maxWidth: "100%",
            minWidth: 0,
            zIndex: 10,
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 3,
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          {/* Loading */}

          {loading ? (
            <Box sx={{ p: 2 }}>
              <Typography
                sx={{
                  color: "text.secondary",
                  overflowWrap: "anywhere",
                }}
              >
                {t.loading}
              </Typography>
            </Box>
          ) : results.length === 0 ? (
            <Box sx={{ p: 2 }}>
              <Typography
                sx={{
                  color: "text.secondary",
                  textAlign: direction === "rtl" ? "right" : "left",
                }}
              >
                {t.noCityFound}
              </Typography>
            </Box>
          ) : (
            /* Results */

            results.map((result, index) => (
              <Box
                key={result.id}
                role="option"
                aria-selected={highlightedIndex === index}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => selectResult(result)}
                sx={{
                  p: 2,
                  minWidth: 0,
                  cursor: "pointer",
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  overflow: "hidden",
                  bgcolor:
                    highlightedIndex === index ? "action.hover" : "transparent",

                  "&:hover": {
                    bgcolor: "action.hover",
                  },

                  "&:last-child": {
                    borderBottom: "none",
                  },
                }}
              >
                {/* City Name */}

                <Typography
                  sx={{
                    color: "text.primary",
                    fontWeight: "bold",
                    overflowWrap: "anywhere",
                    textAlign: direction === "rtl" ? "right" : "left",
                  }}
                >
                  {result.name}
                </Typography>

                {/* Country / Region */}

                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    mt: 0.5,
                    overflowWrap: "anywhere",
                    textAlign: direction === "rtl" ? "right" : "left",
                  }}
                >
                  {result.country}

                  {result.admin1 ? ` - ${result.admin1}` : ""}
                </Typography>
              </Box>
            ))
          )}
        </Paper>
      )}
    </Box>
  );
}
