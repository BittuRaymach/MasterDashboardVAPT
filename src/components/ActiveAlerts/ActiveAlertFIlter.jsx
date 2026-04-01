import React, {
  useCallback,
  useEffect,
  useState,
  useMemo,
  useTransition,
} from "react";
import {
  Box,
  Button,
  Autocomplete,
  TextField,
  Chip,
  Typography,
  Switch,
} from "@mui/material";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { Download, Filter } from "lucide-react";

const ActiveAlertFilter = ({
  onFilterChange,
  crewListData = [],
  loadDate,
  timeZone = "UTC",
  setTimeZone,
  handleExportAllFilteredData,
}) => {
  const [isPending, startTransition] = useTransition();
  const [isToggling, setIsToggling] = useState(false);

  // Get current date and tomorrow's date
  const today = useMemo(() => new Date(), []);
  const tomorrow = useMemo(() => {
    const date = new Date(today);
    date.setDate(today.getDate() + 1);
    return date;
  }, [today]);

  const formatDate = useCallback((date) => {
    const day = date.getDate();
    const month = date.toLocaleString("en-US", { month: "short" });
    const year = date.getFullYear().toString().slice(-2);
    return `${day} ${month} ${year}`;
  }, []);

  const currentDate = useMemo(() => formatDate(today), [today, formatDate]);
  const tomorrowDate = useMemo(
    () => formatDate(tomorrow),
    [tomorrow, formatDate]
  );

  const [filters, setFilters] = useState({
    crewType: [],
    rank: [],
    base: [],
    fleet: [],
    crewStatus: [],
    crewId: null,
    function: [],
    date: [currentDate],
  });

  // Memoize filter options with optimized processing
// UPDATED filterOptions (dynamic based on selected date)
  const filterOptions = useMemo(() => {
    if (crewListData?.length === 0) {
      return {
        crewTypes: [],
        ranks: [],
        bases: [],
        fleetTypes: [],
        crewStatuses: [],
        crewId: [],
        functions: [],
        dates: [],
      };
    }
    // Step 1: Extract all available dates (always from full dataset)
    const dateField = timeZone === "UTC" ? "StartDate" : "StartDateIst";
    const datesSet = new Set();
    for (const item of crewListData) {
      if (item[dateField]) {
        const dateStr = item[dateField].split(" ")[0];
        const dateObj = new Date(dateStr);
        if (!isNaN(dateObj)) {
          const formattedDate = formatDate(dateObj);
          datesSet.add(formattedDate);
        }
      }
    }
    const sortedDates = Array.from(datesSet).sort(
      (a, b) => new Date(a) - new Date(b)
    );
    // Step 2: Get selected dates from filters
    const selectedDates = filters.date?.length ? filters.date : [];
    // Step 3: Filter data based on selected date(s)
    const filteredCrewData = crewListData.filter((item) => {
      if (!item[dateField]) return false;
      const dateStr = item[dateField].split(" ")[0];
      const dateObj = new Date(dateStr);
      if (isNaN(dateObj)) return false;
      const formattedDate = formatDate(dateObj);
      return selectedDates.includes(formattedDate);
      // return filters?.date?.includes(formattedDate);
    });
    // Step 4: Build options only from filtered data
    const crewTypes = new Set();
    const ranks = new Set();
    const bases = new Set();
    const fleets = new Set();
    const crewStatuses = new Set();
    const crewIds = new Set();
    const functions = new Set();
    for (const item of filteredCrewData) {
      if (item.StaffOrFlight) crewIds.add(item.StaffOrFlight);
      if (item.AlertGroup) crewTypes.add(item.AlertGroup);
      if (item.Rank) ranks.add(item.Rank);
      if (item.Base) bases.add(item.Base);
      if (item.Fleet) fleets.add(item.Fleet);
      if (item.AlertCategory) crewStatuses.add(item.AlertCategory);
      if (item.FunctionCode) functions.add(item.FunctionCode);
    }
    return {
      crewTypes: Array.from(crewTypes).sort(),
      crewId: Array.from(crewIds).sort(),
      ranks: Array.from(ranks).sort(),
      bases: Array.from(bases).sort(),
      fleetTypes: Array.from(fleets).sort(),
      crewStatuses: Array.from(crewStatuses).sort(),
      functions: Array.from(functions).sort(),
      dates: sortedDates, // :point_left: dates are from full dataset (not filtered)
    };
  }, [crewListData, timeZone, formatDate, filters.date]); // :point_left: filters.date added here

  // Initialize default date filter
  useEffect(() => {
    const defaultDate = filterOptions.dates.includes(currentDate)
      ? [currentDate]
      : filterOptions.dates.includes(tomorrowDate)
      ? [tomorrowDate]
      : filterOptions.dates.length > 0
      ? [filterOptions.dates[0]]
      : [];

    if (filters.date.length === 0 && defaultDate.length > 0) {
      setFilters((prev) => ({
        ...prev,
        date: defaultDate,
      }));
    }
  }, [filterOptions.dates, currentDate, tomorrowDate, filters.date.length]);

  // Debounce filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      onFilterChange(filters);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters, onFilterChange]);

  const handleFilterChange = useCallback((key, newValue) => {
    setFilters((prev) => ({
      ...prev,
      [key]: newValue ?? (key === "crewId" ? null : []),
    }));
  }, []);

  // Optimized timezone toggle with smooth animation
  const handleTimezoneToggle = useCallback(() => {
    if (isToggling) return;

    setIsToggling(true);
    const newTimeZone = timeZone === "UTC" ? "IST" : "UTC";

    // Use startTransition for non-blocking UI updates
    startTransition(() => {
      setTimeZone(newTimeZone);
      setFilters((prev) => ({
        ...prev,
        date: [currentDate],
      }));
    });

    // Reset toggling state after animation completes
    setTimeout(() => setIsToggling(false), 400); // Match animation duration
  }, [timeZone, setTimeZone, currentDate, isToggling]);

  const resetFilters = useCallback(() => {
    if (timeZone !== "UTC") {
      setTimeZone("UTC");
    }

    const defaultDate = filterOptions.dates.includes(currentDate)
      ? [currentDate]
      : filterOptions.dates.includes(tomorrowDate)
      ? [tomorrowDate]
      : filterOptions.dates.length > 0
      ? [filterOptions.dates[0]]
      : [];

    const defaultFilters = {
      crewType: [],
      rank: [],
      base: [],
      fleet: [],
      crewStatus: [],
      crewId: null,
      function: [],
      date: defaultDate,
    };
    setFilters(defaultFilters);
  }, [currentDate, tomorrowDate, filterOptions.dates, timeZone, setTimeZone]);

  const filterConfigs = useMemo(
    () => [
      {
        label: "CrewID/FlightNo.",
        value: filters.crewId,
        options: filterOptions.crewId,
        onChange: (newValue) => handleFilterChange("crewId", newValue),
        id: "crew-id-select",
        multiple: false,
      },
      {
        label: "Alert Group",
        options: filterOptions.crewTypes,
        value: filters.crewType,
        onChange: (newValue) => handleFilterChange("crewType", newValue),
        id: "crew-type-select",
        multiple: true,
      },
      {
        label: "Rank",
        options: filterOptions.ranks,
        value: filters.rank,
        onChange: (newValue) => handleFilterChange("rank", newValue),
        id: "rank-select",
        multiple: true,
      },
      {
        label: "Base",
        options: filterOptions.bases,
        value: filters.base,
        onChange: (newValue) => handleFilterChange("base", newValue),
        id: "base-select",
        multiple: true,
      },
      {
        label: "Fleet Type",
        options: filterOptions.fleetTypes,
        value: filters.fleet,
        onChange: (newValue) => handleFilterChange("fleet", newValue),
        id: "fleet-select",
        multiple: true,
      },
      {
        label: "Crew Status",
        options: filterOptions.functions,
        value: filters.function,
        onChange: (newValue) => handleFilterChange("function", newValue),
        id: "function-select",
        multiple: true,
      },
      {
        label: "Date",
        options: filterOptions.dates,
        value: filters.date,
        onChange: (newValue) => handleFilterChange("date", newValue),
        id: "date-select",
        multiple: true,
      },
    ],
    [filters, filterOptions, handleFilterChange]
  );

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 2,
          padding: "14px",
          borderRadius: "8px",
          overflowX: "auto",
          overflowY: "hidden",
          whiteSpace: "nowrap",
          flexWrap: "nowrap",
          minWidth: "100%",
          backgroundColor: "#f5f5f5",
          border: "1px solid #ddd",
          boxShadow: 1,
          "&::-webkit-scrollbar": {
            height: "8px",
          },
          "&::-webkit-scrollbar-track": {
            background: "#e0e0e0",
            borderRadius: "4px",
          },
          "&::-webkit-scrollbar-thumb": {
            background: "#888",
            borderRadius: "4px",
            "&:hover": {
              background: "#555",
            },
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            height: "40px",
            flexShrink: 0,
          }}
        >
          <Filter size={24} color="#FF8C00" />
        </Box>
        {filterConfigs.map(
          ({ label, options, value, onChange, id, multiple }) => (
            <Box
              key={id}
              sx={{ height: "40px", flexShrink: 0, minWidth: "180px" }}
            >
              <Autocomplete
                multiple={multiple}
                id={id}
                options={options || []}
                value={value || (multiple ? [] : null)}
                onChange={(_, newValue) => onChange(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={label}
                    sx={{
                      fontFamily: "Montserrat",
                      "& .MuiInputLabel-root": {
                        fontSize: "0.875rem",
                      },
                      "& .MuiOutlinedInput-root": {
                        height: "40px",
                        padding: "0 8px",
                      },
                    }}
                  />
                )}
                renderTags={(tagValue, getTagProps) =>
                  tagValue.map((option, index) => {
                    const { ...chipProps } = getTagProps({ index });
                    return (
                      <Chip
                        key={option}
                        label={option}
                        size="small"
                        {...chipProps}
                        sx={{
                          height: "24px",
                          backgroundColor: "#ff6322",
                          color: "white",
                          fontFamily: "Montserrat",
                          "& .MuiChip-deleteIcon": {
                            color: "white",
                            "&:hover": { color: "#ffccbc" },
                          },
                        }}
                      />
                    );
                  })
                }
                sx={{
                  width: "180px",
                  "& .MuiOutlinedInput-root": {
                    height: "40px",
                    padding: "0 8px",
                    backgroundColor: "#f5f5f5",
                    borderRadius: 2,
                    transition:
                      "transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out",
                    "& .MuiAutocomplete-input": {
                      padding: "0 !important",
                      fontSize: "0.875rem",
                      fontFamily: "Montserrat",
                    },
                    "& .MuiAutocomplete-endAdornment": {
                      right: "8px",
                    },
                    "& .MuiAutocomplete-tag": {
                      height: "24px",
                      maxWidth: "calc(100% - 20px)",
                    },
                  },
                }}
                size="small"
                disableCloseOnSelect={multiple}
                limitTags={1}
              />
            </Box>
          )
        )}

        {/* Animated Timezone Toggle */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            height: "40px",
            flexShrink: 0,
            ml: 2,
            position: "relative",
            transition: "all 0.3s ease",
          }}
        >
          <Typography
            sx={{
              fontFamily: "Montserrat",
              fontWeight: timeZone === "UTC" ? "bold" : "normal",
              color: timeZone === "UTC" ? "#1976d2" : "#666",
              transition: "all 0.3s ease",
              transform: timeZone === "UTC" ? "scale(1.05)" : "scale(1)",
            }}
          >
            UTC
          </Typography>

          <Box
            sx={{ position: "relative", display: "flex", alignItems: "center" }}
          >
            <Switch
              checked={timeZone === "IST"}
              onChange={handleTimezoneToggle}
              color="primary"
              disabled={isToggling || isPending}
              aria-label={`Toggle timezone between UTC and IST, currently ${timeZone}`}
              sx={{
                transition: "transform 0.3s ease, opacity 0.3s ease",
                opacity: isToggling || isPending ? 0.6 : 1,
                transform: isToggling ? "scale(0.95) rotate(5deg)" : "scale(1)",
                "& .MuiSwitch-track": {
                  transition: "background-color 0.3s ease",
                  backgroundColor: isToggling ? "#ccc" : undefined,
                },
                "& .MuiSwitch-thumb": {
                  transition: "transform 0.3s ease",
                  transform: isToggling ? "scale(0.9)" : "scale(1)",
                },
              }}
            />

            {/* CSS-based loading indicator */}
            {(isToggling || isPending) && (
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: 24,
                  height: 24,
                  border: "3px solid #1976d2",
                  borderTopColor: "transparent",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                  "@keyframes spin": {
                    "0%": { transform: "translate(-50%, -50%) rotate(0deg)" },
                    "100%": {
                      transform: "translate(-50%, -50%) rotate(360deg)",
                    },
                  },
                }}
              />
            )}
          </Box>

          <Typography
            sx={{
              fontFamily: "Montserrat",
              fontWeight: timeZone === "IST" ? "bold" : "normal",
              color: timeZone === "IST" ? "#1976d2" : "#666",
              transition: "all 0.3s ease",
              transform: timeZone === "IST" ? "scale(1.05)" : "scale(1)",
            }}
          >
            IST
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, height: "40px", flexShrink: 0 }}>
          <Button
            variant="outlined"
            onClick={resetFilters}
            startIcon={<RestartAltIcon />}
            sx={{
              height: "40px",
              width: "120px",
              borderColor: "#00C1D4",
              backgroundColor: "#00C1D4",
              color: "white",
              "&:hover": {
                borderColor: "#FF8C00",
                color: "#fff",
              },
              fontFamily: "Montserrat",
              transition: "all 0.2s ease",
            }}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            onClick={handleExportAllFilteredData}
            sx={{
              backgroundColor: "#1976d2",
              color: "#fff",
              fontWeight: "bold",
              fontFamily: "Montserrat",
              "&:hover": {
                backgroundColor: "#1565c0",
              },
            }}
          >
            <Download />
            Export All
          </Button>
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 1,
          height: "40px",
          flexShrink: 0,
          alignItems: "center",
        }}
      >
        <Typography
          sx={{
            fontFamily: "Montserrat",
            fontSize: "1rem",
            color: "#002633",
            whiteSpace: "nowrap",
            fontWeight: "medium",
            textShadow: "1px 1px 2px rgba(0, 0, 0, 0.2)",
          }}
        >
          Latest Alerts Fetched At: {loadDate}
        </Typography>
      </Box>
    </>
  );
};

export default React.memo(ActiveAlertFilter);
