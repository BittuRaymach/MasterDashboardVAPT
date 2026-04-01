import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Autocomplete,
  TextField,
  Slider,
  InputAdornment,
} from "@mui/material";
import { RotateCw, Search, Funnel } from "lucide-react";

const ActualCrewHoursFilters = ({
  onFilterChange,
  crewGrossData = [],
  loading = false,
}) => {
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

  const currentMonthYear = formatDateToMonthYear(new Date());

  const [filters, setFilters] = useState({
    crewType: ["FD"],
    rank: [],
    base: [],
    fleet: [],
    crewStatus: [],
    monthYear: [currentMonthYear],
    varianceRange: [0, 0],
    crewId: "",
  });

  const [filterOptions, setFilterOptions] = useState({
    crewTypes: [],
    ranks: [],
    bases: [],
    fleetTypes: [],
    crewStatuses: [],
    dateOptions: [],
    varianceMinMax: [0, 0],
  });

  useEffect(() => {
    if (crewGrossData?.length > 0) {
      const crewTypes = new Set();
      const ranks = new Set();
      const bases = new Set();
      const fleets = new Set();
      const crewStatuses = new Set();
      const dates = new Set();

      let lowestNegative = 0;
      let highestPositive = 0;

      crewGrossData.forEach((item) => {
        if (item.CrewType) crewTypes.add(item.CrewType);
        if (item.CrewRank) ranks.add(item.CrewRank);
        if (item.CrewBase) bases.add(item.CrewBase);
        if (item.FleetType && item.FleetType !== "Cabin Crew(All Fleet)")
          fleets.add(item.FleetType);
        if (item.CrewStatus) crewStatuses.add(item.CrewStatus);
        if (item.MonthYear) {
          const formatted = formatDateToMonthYear(item.MonthYear);
          if (formatted) dates.add(formatted);
        }

        const variance = parseFloat(item.Variance);
        if (!isNaN(variance)) {
          if (variance < lowestNegative) lowestNegative = variance;
          if (variance > highestPositive) highestPositive = variance;
        }
      });

      const varianceRange = [lowestNegative, highestPositive];

      setFilterOptions({
        crewTypes: Array.from(crewTypes).sort(),
        ranks: Array.from(ranks).sort(),
        bases: Array.from(bases).sort(),
        fleetTypes: Array.from(fleets).sort(),
        crewStatuses: Array.from(crewStatuses).sort(),
        dateOptions: Array.from(dates).sort(
          (a, b) => new Date(b) - new Date(a),
        ),
        varianceMinMax: varianceRange,
      });

      setFilters((prev) => ({
        ...prev,
        varianceRange,
      }));
    }
  }, [crewGrossData, formatDateToMonthYear]);

  const handleFilterChange = (key, newValue) => {
    setFilters((prev) => {
      const updated = { ...prev, [key]: newValue };

      if (key === "crewType") {
        if (newValue.includes("CC")) {
          updated.fleet = ["Cabin Crew(All Fleet)"];
          updated.rank = updated.rank.filter((r) => !["CP", "FO"].includes(r));
        } else if (newValue.includes("FD")) {
          if (prev.fleet.includes("Cabin Crew(All Fleet)")) updated.fleet = [];
          updated.rank = updated.rank.filter((r) => !["CC", "SCC"].includes(r));
        }
      }

      if (key === "rank") {
        if (newValue.some((r) => ["CC", "SCC"].includes(r))) {
          updated.crewType = ["CC"];
          updated.fleet = ["Cabin Crew(All Fleet)"];
        } else if (newValue.some((r) => ["CP", "FO"].includes(r))) {
          updated.crewType = ["FD"];
          updated.fleet = updated.fleet.filter(
            (f) => f !== "Cabin Crew(All Fleet)",
          );
        }
      }

      return updated;
    });
  };

  const handleCrewIdChange = (e) => {
    const value = e.target.value;
    // Only digits, max 8 characters
    if (/^\d{0,8}$/.test(value)) {
      handleFilterChange("crewId", value);
    }
  };

  const handleRangeChange = (event, newValue) => {
    setFilters((prev) => ({ ...prev, varianceRange: newValue }));
  };

  const handleCrewIdKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      applyFilters();
    }
  };

  const applyFilters = () => onFilterChange(filters);

  const resetFilters = () => {
    const resetState = {
      crewType: ["FD"],
      rank: [],
      base: [],
      fleet: [],
      crewStatus: [],
      monthYear: [currentMonthYear],
      varianceRange: filterOptions.varianceMinMax,
      crewId: "",
    };
    setFilters(resetState);
    onFilterChange(resetState);
  };

  const getFilteredOptions = () => {
    const { crewType, rank } = filters;
    const isCC = crewType.includes("CC");
    const isFD = crewType.includes("FD");
    const hasCCRank = rank.some((r) => ["CC", "SCC"].includes(r));
    const hasFDRank = rank.some((r) => ["CP", "FO"].includes(r));

    return {
      crewTypes: filterOptions.crewTypes.filter((type) => {
        if (hasCCRank) return type === "CC";
        if (hasFDRank) return type === "FD";
        return true;
      }),
      ranks: filterOptions.ranks.filter((r) => {
        if (isCC) return !["CP", "FO"].includes(r);
        if (isFD) return !["CC", "SCC"].includes(r);
        return true;
      }),
      fleetTypes:
        isCC || hasCCRank
          ? ["Cabin Crew(All Fleet)"]
          : filterOptions.fleetTypes,
      bases: filterOptions.bases,
      crewStatuses: filterOptions.crewStatuses,
      dateOptions: filterOptions.dateOptions,
    };
  };

  const filteredOptions = getFilteredOptions();

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "nowrap",
        alignItems: "center",
        gap: 1.5,
        padding: "8px 16px",
        overflowX: "auto",
        whiteSpace: "nowrap",
        width: "100%",
        backgroundColor: "#fafafa",
        borderRadius: 1,
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        "&::-webkit-scrollbar": {
          height: "6px",
        },
        "&::-webkit-scrollbar-thumb": {
          backgroundColor: "#bbb",
          borderRadius: "3px",
        },
      }}
    >
      {/* Crew ID - 8 digits only */}
      <TextField
        label="Crew ID"
        value={filters.crewId}
        onChange={handleCrewIdChange}
        onKeyDown={handleCrewIdKeyDown}
        placeholder="12345678"
        size="small"
        inputProps={{
          maxLength: 8,
          inputMode: "numeric",
          pattern: "[0-9]*",
        }}
        sx={{
          width: 190,
          "& .MuiOutlinedInput-root": {
            height: 38,
            backgroundColor: "#fff",
            borderRadius: 1.5,
          },
          "& .MuiInputBase-input": {
            fontSize: "0.85rem",
            paddingLeft: "8px",
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search size={18} color="#757575" style={{ marginRight: 2 }} />
            </InputAdornment>
          ),
        }}
      />

      {/* Other filters */}
      {[
        {
          label: "Crew Type",
          key: "crewType",
          options: filteredOptions.crewTypes,
          multiple: false,
        },
        { label: "Rank", key: "rank", options: filteredOptions.ranks },
        { label: "Base", key: "base", options: filteredOptions.bases },
        {
          label: "Fleet",
          key: "fleet",
          options: filteredOptions.fleetTypes,
          disabled:
            filters.crewType.includes("CC") ||
            filters.rank.some((r) => ["CC", "SCC"].includes(r)),
        },
        {
          label: "Status",
          key: "crewStatus",
          options: filteredOptions.crewStatuses,
        },
        {
          label: "Month",
          key: "monthYear",
          options: filteredOptions.dateOptions,
          multiple: false,
        },
      ].map(({ label, key, options, multiple = true, disabled = false }) => (
        <Autocomplete
          key={key}
          multiple={multiple}
          options={options}
          value={filters[key]}
          onChange={(_, nv) => handleFilterChange(key, nv)}
          size="small"
          disableCloseOnSelect={multiple}
          limitTags={1}
          disabled={disabled}
          sx={{
            width: 190,
            "& .MuiOutlinedInput-root": {
              height: 38,
              backgroundColor: "#fff",
              borderRadius: 1.5,
            },
            "& .MuiAutocomplete-inputRoot": {
              fontSize: "0.85rem",
            },
            "& .MuiAutocomplete-tag": {
              height: 22,
              fontSize: "0.75rem",
              backgroundColor: "#ff6322",
              color: "white",
            },
          }}
          renderInput={(params) => (
            <TextField {...params} label={label} size="small" />
          )}
        />
      ))}

      {/* Variance Range */}
      <Box sx={{ width: 170, mx: 1, flexShrink: 0 }}>
        <Box
          sx={{
            fontSize: "0.72rem",
            color: "text.secondary",
            fontWeight: 500,
            mb: 0.5,
          }}
        >
          Variance: {filters.varianceRange[0]} – {filters.varianceRange[1]}
        </Box>
        <Slider
          value={filters.varianceRange}
          onChange={handleRangeChange}
          min={filterOptions.varianceMinMax[0]}
          max={filterOptions.varianceMinMax[1]}
          size="small"
          valueLabelDisplay="auto"
          sx={{
            height: 4,
            color: "#ff6322",
            "& .MuiSlider-thumb": { width: 12, height: 12 },
          }}
        />
      </Box>

      {/* Buttons */}
      <Box sx={{ display: "flex", gap: 1, flexShrink: 0 }}>
        <Button
          variant="contained"
          size="small"
          onClick={applyFilters}
          startIcon={<Funnel fontSize="small" />}
          disabled={loading}
          sx={{
            height: 38,
            minWidth: 92,
            backgroundColor: "#ff6322",
            fontSize: "0.85rem",
            px: 2,
            "&:hover": { backgroundColor: "#FF8C00" },
          }}
        >
          Apply
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={resetFilters}
          startIcon={<RotateCw fontSize="small" />}
          disabled={loading}
          sx={{
            height: 38,
            minWidth: 92,
            borderColor: "#ff6322",
            color: "#ff6322",
            fontSize: "0.85rem",
            px: 2,
            "&:hover": { borderColor: "#FF8C00", color: "#FF8C00" },
          }}
        >
          Reset
        </Button>
      </Box>
    </Box>
  );
};

export default ActualCrewHoursFilters;
