import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { Search, RotateCcw } from "lucide-react";
import {
  IconButton,
  InputAdornment,
  OutlinedInput,
  InputLabel,
  FormControl,
  Box,
  Button,
  Chip,
  Autocomplete,
  TextField,
  useTheme,
  Typography,
} from "@mui/material";

const CCFilters = ({
  data,
  selectedRank = [],
  selectedBase = [],
  selectedFleet = [],
  selectedDesignation = [],
  selectedDate = "",
  onDesignationChange,
  onRankChange,
  onBaseChange,
  onFleetChange,
  onSearchClick,
  onCrewIdChange,
  onResetFilters,
  onDateChange,
  ccDashboardLastUpdate,
}) => {
  const theme = useTheme();
  const [localCrewId, setLocalCrewId] = useState("");
  const debounceTimerRef = useRef(null);

  // Memoize the date formatting function
  const formatDateToMonthYear = useCallback((dateString) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      const currentDate = new Date();
      return currentDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
      });
    }
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long" });
  }, []);

  // Memoize filter options
  const filterOptions = useMemo(() => {
    if (!data.length) {
      return {
        designationOptions: [],
        rankOptions: [],
        baseOptions: [],
        fleetOptions: [],
        dateOptions: [],
      };
    }

    const designations = new Set();
    const ranks = new Set();
    const bases = new Set();
    const fleets = new Set();
    const dates = new Set();

    data.forEach((item) => {
      if (item.CrewStatus) designations.add(item.CrewStatus);
      if (item.RankCode) ranks.add(item.RankCode);
      if (item.Base) bases.add(item.Base);
      if (item.FleetType) fleets.add(item.FleetType);
      if (item.month_year) {
        const formattedDate = formatDateToMonthYear(item.month_year);
        if (formattedDate) dates.add(formattedDate);
      }
    });

    return {
      designationOptions: [...designations].sort(),
      rankOptions: [...ranks].sort(),
      baseOptions: [...bases].sort(),
      fleetOptions: [...fleets].sort(),
      dateOptions: [...dates].sort((a, b) => new Date(b) - new Date(a)),
    };
  }, [data, formatDateToMonthYear]);

  // Optimized crew ID input handler with debouncing
  const handleCrewIdInputChange = useCallback(
    (event) => {
      const value = event.target.value.trim();

      if (!/^\d{0,8}$/.test(value)) return;

      setLocalCrewId(value);

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        onCrewIdChange({ target: { value } });
      }, 500);
    },
    [onCrewIdChange]
  );

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Set initial date if none selected
  useEffect(() => {
    const currentDate = new Date();
    const currentMonthYear = currentDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });

    if (
      (!selectedDate || selectedDate.length === 0) &&
      filterOptions.dateOptions.length > 0
    ) {
      const defaultDate =
        filterOptions.dateOptions.find((date) => date === currentMonthYear) ||
        filterOptions.dateOptions[0];
      onDateChange([defaultDate]);
    }
  }, [filterOptions.dateOptions, selectedDate, onDateChange]);

  // Update the styles in useMemo
  const styles = useMemo(
    () => ({
      filterStyle: {
        width: { xs: "100%", sm: "48%", md: "auto" },
        minWidth: { xs: "100%", sm: "200px", md: "180px" }, // Reduced minWidth
        maxWidth: { xs: "100%", sm: "48%", md: "200px" }, // Reduced maxWidth
        flexGrow: { xs: 1, md: 0 },
        flexShrink: 0,
        m: 0,
      },
      autocompleteStyle: {
        "& .MuiOutlinedInput-root": {
          height: "36px", // Reduced height
          padding: "0 6px", // Reduced padding
          backgroundColor: "#fff",
          borderRadius: 1, // Smaller border radius
          "& .MuiAutocomplete-input": {
            padding: "0 !important",
            fontSize: "0.8rem", // Smaller font size
            fontFamily: "Montserrat",
          },
        },
        "& .MuiOutlinedInput-root .MuiAutocomplete-endAdornment": {
          right: "6px", // Adjusted for smaller input
        },
        "& .MuiInputLabel-root": {
          fontSize: "0.8rem", // Smaller label font size
          transform: "translate(14px, 10px) scale(1)", // Adjust label position
          "&.MuiInputLabel-shrink": {
            transform: "translate(14px, -6px) scale(0.75)",
          },
        },
      },
      containerStyle: {
        position: "relative",
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        flexWrap: "wrap",
        justifyContent: { xs: "stretch", sm: "center" },
        alignItems: "flex-start",
        gap: { xs: 1, sm: 1.5 }, // Reduced gap
        width: "100%",
        padding: "12px", // Reduced padding
        marginBottom: 1,
        backgroundColor:
          theme.palette.mode === "dark"
            ? "rgba(255, 255, 255, 0.05)"
            : "rgba(255, 255, 255, 0.7)",
        borderRadius: 2,
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        "& > *": {
          margin: "0 !important",
        },
      },
      resetButtonContainer: {
        display: "flex",
        width: { xs: "100%", sm: "auto" },
        justifyContent: { xs: "center", sm: "flex-end" },
        marginTop: { xs: 1, sm: 0 }, // Reduced marginTop
        marginLeft: { xs: 0, sm: "auto" },
        alignSelf: { xs: "stretch", sm: "center" },
      },
      resetButton: {
        width: { xs: "100%", sm: "auto" },
        minWidth: "100px", // Reduced minWidth
        height: "36px", // Reduced height
        backgroundColor: "#c71b27ff",
        "&:hover": { backgroundColor: "#00c1d4" },
        fontFamily: "Montserrat",
        borderRadius: 1, // Smaller border radius
        fontWeight: 600,
        fontSize: "0.8rem", // Smaller font size
        display: "flex",
        alignItems: "center",
        gap: 1,
      },
      lastUpdateStyle: {
        position: { xs: "static", sm: "absolute" },
        bottom: { sm: "4px" }, // Adjusted for smaller container
        right: { sm: "12px" },
        display: "flex",
        gap: 0.5, // Reduced gap
        alignItems: "center",
        marginTop: { xs: 1, sm: 0 }, // Reduced marginTop
      },
    }),
    [theme]
  );

  // Memoize filter configurations
  const filterConfigs = useMemo(
    () => [
      {
        label: "Designation",
        options: filterOptions.designationOptions,
        value: selectedDesignation,
        onChange: onDesignationChange,
        id: "designation-select",
      },
      {
        label: "Base",
        options: filterOptions.baseOptions,
        value: selectedBase,
        onChange: onBaseChange,
        id: "base-select",
      },
      {
        label: "Rank",
        options: filterOptions.rankOptions,
        value: selectedRank,
        onChange: onRankChange,
        id: "rank-select",
      },
      {
        label: "Fleet Type",
        options: filterOptions.fleetOptions,
        value: selectedFleet,
        onChange: onFleetChange,
        id: "fleet-select",
      },
      {
        label: "Month & Year",
        options: filterOptions.dateOptions,
        value: selectedDate.length > 0 ? selectedDate[0] : "",
        onChange: onDateChange,
        id: "date-select",
        multiple: false,
      },
    ],
    [
      filterOptions,
      selectedDesignation,
      selectedBase,
      selectedRank,
      selectedFleet,
      selectedDate,
      onDesignationChange,
      onBaseChange,
      onRankChange,
      onFleetChange,
      onDateChange,
    ]
  );

  const handleReset = useCallback(() => {
    setLocalCrewId("");
    onResetFilters();
  }, [onResetFilters]);

  return (
    <Box sx={styles.containerStyle}>
      {/* Crew ID Input */}
      <Box sx={styles.filterStyle}>
        <FormControl fullWidth>
          <InputLabel htmlFor="crew-id" sx={{ fontFamily: "Montserrat", fontSize: "0.8rem" }}>
            Crew ID
          </InputLabel>
          <OutlinedInput
            id="crew-id"
            value={localCrewId}
            onChange={handleCrewIdInputChange}
            endAdornment={
              <InputAdornment position="end">
                <IconButton onClick={onSearchClick} disabled={!localCrewId}>
                  <Search size={16} /> {/* Reduced icon size */}
                </IconButton>
              </InputAdornment>
            }
            label="Crew ID"
            inputProps={{
              maxLength: 8,
              inputMode: "numeric",
              pattern: "[0-9]*",
            }}
            sx={{
              height: "36px", // Reduced height
              borderRadius: 1, // Smaller border radius
              backgroundColor: "#fff",
              padding: "4px 6px", // Reduced padding
              fontSize: "0.8rem", // Smaller font size
              fontFamily: "Montserrat",
            }}
          />
        </FormControl>
      </Box>

      {/* Filter Autocompletes */}
      {filterConfigs.map(
        ({ label, options, value, onChange, id, multiple = true }) => (
          <Box key={id} sx={styles.filterStyle}>
            <Autocomplete
              multiple={multiple}
              id={id}
              options={options}
              value={value}
              onChange={(_, newValue) =>
                onChange(multiple ? newValue : [newValue])
              }
              disableCloseOnSelect={multiple}
              limitTags={1}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={label}
                  sx={{ fontFamily: "Montserrat", fontSize: "0.8rem" }}
                />
              )}
              renderTags={(tagValue, getTagProps) =>
                tagValue.map((option, index) => (
                  <Chip
                    key={option}
                    label={option}
                    size="small"
                    {...getTagProps({ index })}
                    sx={{
                      backgroundColor: "#c71b27ff",
                      color: "white",
                      fontSize: "0.75rem", // Smaller chip font size
                      height: "24px", // Reduced chip height
                      "& .MuiChip-deleteIcon": {
                        color: "white",
                        "&:hover": { color: "#ff4444" },
                        fontSize: "0.75rem",
                      },
                    }}
                  />
                ))
              }
              sx={styles.autocompleteStyle}
              size="small"
            />
          </Box>
        )
      )}

      {/* Reset Button */}
      <Box sx={styles.resetButtonContainer}>
        <Button
          variant="contained"
          size="large"
          sx={styles.resetButton}
          onClick={handleReset}
          startIcon={<RotateCcw size={16} />}
        >
          Reset
        </Button>
      </Box>

      {/* Last Update Display */}
      <Box sx={styles.lastUpdateStyle}>
        <Typography
          variant="body2"
          sx={{
            color: "#520606ff",
            fontFamily: "Montserrat",
            fontSize: "0.75rem", // Smaller font size
          }}
        >
          Updated At:
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: "#520606ff",
            fontFamily: "Montserrat",
            fontSize: "0.75rem", // Smaller font size
          }}
        >
          {ccDashboardLastUpdate ? ccDashboardLastUpdate : "N/A"}
        </Typography>
      </Box>
    </Box>
  );
};

export default CCFilters;