import { useEffect, useState, useRef, useCallback } from "react";
import {
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  OutlinedInput,
  TextField,
  Autocomplete,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

const getCurrentDate = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

const LeaveBalanceFilter = ({ onFilterChange, leaveDistributionData = [] }) => {
  const [localCrewId, setLocalCrewId] = useState("");
  const [filters, setFilters] = useState({
    crewId: "",
    rank: [],
    base: [],
    fleet: [],
    crewType: [],
    fromDate: getCurrentDate(),
    toDate: getCurrentDate(),
  });

  const debounceTimerRef = useRef(null);

  // Extract filter options from Leave Distribution Data
  const [filterOptions, setFilterOptions] = useState({
    ranks: [],
    bases: [],
    fleetTypes: [],
    crewTypes: [],
  });

  // Update filter options based on Leave Distribution Data
  useEffect(() => {
    if (Array.isArray(leaveDistributionData) && leaveDistributionData.length > 0) {
      const bases = new Set();
      const fleets = new Set();
      const ranks = new Set();
      const types = new Set();

      leaveDistributionData.forEach((item) => {
        if (item?.Base) bases.add(item.Base);
        if (item?.FleetType) fleets.add(item.FleetType);
        if (item?.Rank) ranks.add(item.Rank);
        if (item?.CrewType) types.add(item.CrewType);
      });

      setFilterOptions({
        bases: Array.from(bases).sort((a, b) => a.localeCompare(b)),
        fleetTypes: Array.from(fleets).sort((a, b) => a.localeCompare(b)),
        ranks: Array.from(ranks).sort((a, b) => a.localeCompare(b)),
        crewTypes: Array.from(types).sort((a, b) => a.localeCompare(b)),
      });
    }
  }, [leaveDistributionData]);

  // Apply filters whenever they change
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      if (Array.isArray(leaveDistributionData) && leaveDistributionData.length > 0) {
        onFilterChange(filters);
      }
    }, 300);

    return () => clearTimeout(debounceTimerRef.current);
  }, [filters, onFilterChange, leaveDistributionData]);

  const handleCrewIdChange = useCallback((event) => {
    const value = event.target.value.trim();
    if (!/^\d{0,8}$/.test(value)) return;

    setLocalCrewId(value);
    setFilters((prev) => ({ ...prev, crewId: value }));
  }, []);

  const handleFilterChange = useCallback((key, newValue) => {
    setFilters((prev) => ({ ...prev, [key]: newValue }));
  }, []);

  const handleDateChange = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setLocalCrewId("");
    setFilters({
      crewId: "",
      rank: [],
      base: [],
      fleet: [],
      crewType: [],
      fromDate: getCurrentDate(),
      toDate: getCurrentDate(),
    });
  }, []);

  const filterStyle = {
    width: "200px",
    "& .MuiOutlinedInput-root": {
      height: "40px",
      backgroundColor: "#fff",
      borderRadius: 2,
      fontFamily: "Montserrat",
      padding: "3px 8px",
      "& .MuiOutlinedInput-input": {
        padding: "9px 0",
        fontSize: "0.875rem",
      },
    },
  };

  const autocompleteStyle = {
    width: "200px",
    "& .MuiOutlinedInput-root": {
      height: "40px",
      padding: "6px",
      backgroundColor: "#fff",
      borderRadius: 2,
      fontFamily: "Montserrat",
      "& .MuiAutocomplete-input": {
        padding: "0 !important",
        fontSize: "0.875rem",
      },
      "& .MuiAutocomplete-endAdornment": {
        right: "8px",
      },
      "& .MuiAutocomplete-tag": {
        height: "24px",
        maxWidth: "calc(100% - 20px)",
        backgroundColor: "#ff6322",
        color: "white",
        "& .MuiChip-deleteIcon": {
          color: "white",
          "&:hover": { color: "#ffccbc" },
        },
      },
    },
  };

  const filterConfigs = [
    { label: "Rank", options: filterOptions.ranks, key: "rank", id: "rank-select" },
    { label: "Base", options: filterOptions.bases, key: "base", id: "base-select" },
    { label: "Fleet Type", options: filterOptions.fleetTypes, key: "fleet", id: "fleet-select" },
    { label: "Crew Type", options: filterOptions.crewTypes, key: "crewType", id: "crew-type-select" },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        margin: "0 auto",
        alignItems: "center",
        gap: 1,
        paddingTop: "8px",
        paddingBottom: "8px",
      }}
    >
      {/* Crew ID Input */}
      <Box sx={filterStyle}>
        <FormControl fullWidth>
          <InputLabel
            htmlFor="crew-id"
            sx={{ fontFamily: "Montserrat", marginTop: "-5px" }}
          >
            Crew ID
          </InputLabel>
          <OutlinedInput
            id="crew-id"
            value={localCrewId}
            onChange={handleCrewIdChange}
            endAdornment={
              <InputAdornment position="end">
                <IconButton disabled={!localCrewId}>
                  <SearchIcon />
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
              "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button": {
                display: "none",
              },
              "& input[type=number]": {
                MozAppearance: "textfield",
              },
            }}
          />
        </FormControl>
      </Box>

      {/* Filters - Autocomplete */}
      {filterConfigs.map(({ label, options, key, id }) => (
        <Box key={id} sx={autocompleteStyle}>
          <Autocomplete
            multiple
            id={id}
            options={options}
            value={filters[key]}
            onChange={(_, newValue) => handleFilterChange(key, newValue)}
            renderInput={(params) => (
              <TextField {...params} label={label} variant="outlined" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  key={option}
                  label={option}
                  size="small"
                  {...getTagProps({ index })}
                />
              ))
            }
            size="small"
            disableCloseOnSelect
            limitTags={1}
          />
        </Box>
      ))}

      {/* Date Range Fields */}
      <Box sx={filterStyle}>
        <TextField
          type="date"
          label="From Date"
          value={filters.fromDate}
          onChange={(e) => handleDateChange("fromDate", e.target.value)}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />
      </Box>

      <Box sx={filterStyle}>
        <TextField
          type="date"
          label="To Date"
          value={filters.toDate}
          onChange={(e) => handleDateChange("toDate", e.target.value)}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />
      </Box>

      {/* Reset Button */}
      <Box>
        <Button
          variant="contained"
          onClick={resetFilters}
          startIcon={<RestartAltIcon />}
          sx={{
            height: "40px",
            width: "120px",
            backgroundColor: "#ff6322",
            "&:hover": { backgroundColor: "#FF8C00" },
            fontFamily: "Montserrat",
          }}
        >
          Reset
        </Button>
      </Box>
    </Box>
  );
};

export default LeaveBalanceFilter;