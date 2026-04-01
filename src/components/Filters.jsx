import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import SearchIcon from "@mui/icons-material/Search";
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
  TextField
} from "@mui/material";

function Filters({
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
}) {
  const [localCrewId, setLocalCrewId] = useState("");
  const debounceTimerRef = useRef(null);

  // Memoize the date formatting function first
  const formatDateToMonthYear = useCallback((dateString) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      const currentDate = new Date();
      return currentDate.toLocaleDateString("en-US", { year: "numeric", month: "long" });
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
        dateOptions: []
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
      dateOptions: [...dates].sort((a, b) => new Date(b) - new Date(a))
    };
  }, [data, formatDateToMonthYear]);

  // Optimized crew ID input handler with debouncing
  const handleCrewIdInputChange = useCallback((event) => {
    const value = event.target.value.trim();
    
    if (!/^\d{0,8}$/.test(value)) return;

    setLocalCrewId(value);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      onCrewIdChange({ target: { value } });
    }, 500);
  }, [onCrewIdChange]);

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
    const currentMonthYear = currentDate.toLocaleDateString("en-US", { year: "numeric", month: "long" });
    
    if ((!selectedDate || selectedDate.length === 0) && filterOptions.dateOptions.length > 0) {
      const defaultDate = filterOptions.dateOptions.find(date => date === currentMonthYear) || filterOptions.dateOptions[0];
      onDateChange([defaultDate]);
    }
  }, [filterOptions.dateOptions, selectedDate, onDateChange]);

  // Memoize styles
  const styles = useMemo(() => ({
    filterStyle: {
      width: { xs: "100%", sm: "48%", md: "auto" },
      minWidth: { xs: "100%", sm: "220px", md: "200px" },
      maxWidth: { xs: "100%", sm: "48%", md: "220px" },
      flexGrow: { xs: 1, md: 0 },
      flexShrink: 0,
      m: 0
    },
    autocompleteStyle: {
      "& .MuiOutlinedInput-root": {
        height: "45px",
        padding: "0 8px",
        backgroundColor: "#fff",
        borderRadius: 2,
        "& .MuiAutocomplete-input": {
          padding: "0 !important",
          fontSize: "0.875rem",
          fontFamily: "Montserrat"
        }
      },
      "& .MuiOutlinedInput-root .MuiAutocomplete-endAdornment": {
        right: "8px"
      }
    },
    containerStyle: {
      display: "flex",
      flexDirection: { xs: "column", sm: "row" },
      flexWrap: "wrap",
      justifyContent: { xs: "stretch", sm: "center" },
      alignItems: "flex-start",
      gap: { xs: 1.5, sm: 2 },
      width: "100%",
      padding: "12px",
      "& > *": {
        margin: "0 !important"
      }
    },
    resetButtonContainer: {
      display: "flex",
      width: { xs: "100%", sm: "auto" },
      justifyContent: { xs: "center", sm: "flex-end" },
      marginTop: { xs: 2, sm: 0 },
      marginLeft: { xs: 0, sm: "auto" },
      alignSelf: { xs: "stretch", sm: "center" }
    },
    resetButton: {
      width: { xs: "100%", sm: "auto" },
      minWidth: "120px",
      height: "45px",
      backgroundColor: "#ff6322",
      "&:hover": { backgroundColor: "#FF8C00" },
      fontFamily: "Montserrat",
      fontWeight: 600
    }
  }), []);

  // Memoize filter configurations
  const filterConfigs = useMemo(() => [
    {
      label: "Designation",
      options: filterOptions.designationOptions,
      value: selectedDesignation,
      onChange: onDesignationChange,
      id: "designation-select"
    },
    {
      label: "Base",
      options: filterOptions.baseOptions,
      value: selectedBase,
      onChange: onBaseChange,
      id: "base-select"
    },
    {
      label: "Rank",
      options: filterOptions.rankOptions,
      value: selectedRank,
      onChange: onRankChange,
      id: "rank-select"
    },
    {
      label: "Fleet Type",
      options: filterOptions.fleetOptions,
      value: selectedFleet,
      onChange: onFleetChange,
      id: "fleet-select"
    },
    {
      label: "Month & Year",
      options: filterOptions.dateOptions,
      value: selectedDate.length > 0 ? selectedDate[0] : "",
      onChange: onDateChange,
      id: "date-select",
      multiple: false
    }
  ], [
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
    onDateChange
  ]);

  const handleReset = useCallback(() => {
    setLocalCrewId("");
    onResetFilters();
  }, [onResetFilters]);

  return (
    <Box sx={styles.containerStyle}>
      {/* Crew ID Input */}
      <Box sx={styles.filterStyle}>
        <FormControl fullWidth>
          <InputLabel htmlFor="crew-id" sx={{ fontFamily: "Montserrat" }}>
            Crew ID
          </InputLabel>
          <OutlinedInput
            id="crew-id"
            value={localCrewId}
            onChange={handleCrewIdInputChange}
            endAdornment={
              <InputAdornment position="end">
                <IconButton onClick={onSearchClick} disabled={!localCrewId}>
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            }
            label="Crew ID"
            inputProps={{
              maxLength: 8,
              inputMode: "numeric",
              pattern: "[0-9]*"
            }}
            sx={{
              height: "45px",
              borderRadius: 2,
              backgroundColor: "#fff",
              padding: "4px 8px",
              fontSize: "0.875rem",
              fontFamily: "Montserrat"
            }}
          />
        </FormControl>
      </Box>

      {/* Filter Autocompletes */}
      {filterConfigs.map(({ label, options, value, onChange, id, multiple = true }) => (
        <Box
          key={id}
          sx={styles.filterStyle}
        >
          <Autocomplete
            multiple={multiple}
              id={id}
            options={options}
            value={value}
            onChange={(_, newValue) => onChange(multiple ? newValue : [newValue])}
            disableCloseOnSelect={multiple}
            limitTags={1}
            renderInput={(params) => (
              <TextField
                {...params}
                label={label}
                sx={{ fontFamily: "Montserrat" }}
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
                    backgroundColor: "#0097A7",
                    color: "white",
                    "& .MuiChip-deleteIcon": {
                      color: "white",
                      "&:hover": { color: "#ff4444" }
                    }
                  }}
                />
              ))
            }
            sx={styles.autocompleteStyle}
                      size="small"
                    />
        </Box>
      ))}

      {/* Reset Button */}
      <Box sx={styles.resetButtonContainer}>
        <Button
          variant="contained"
          size="large"
          sx={styles.resetButton}
          onClick={handleReset}
        >
          Reset
        </Button>
      </Box>
    </Box>
  );
}

export default Filters;
