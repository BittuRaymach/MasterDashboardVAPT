import { useMemo, useState, useRef, useCallback } from "react";
import { Box, Button, Chip, Autocomplete, TextField } from "@mui/material";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

const getTodayDate = () => {
  const todayDate = new Date();
  return `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, "0")}-${String(todayDate.getDate()).padStart(2, "0")}`;
};

const CrewUtilizationFilter = ({
  onFilterChange,
  onDateRangeReady, // called only when BOTH dates are set (or both cleared)
  crewUtilizationData = [],
}) => {
  const [localCrewId, setLocalCrewId] = useState("");
  const [filters, setFilters] = useState({
    crewId: "",
    rank: [],
    crewType: [],
    crewStatus: [],
    fleetType: [],
    base: [],
    fromDate: getTodayDate(),
    toDate: getTodayDate(),
  });

  const debounceTimerRef = useRef(null);

  // ✅ Derived with useMemo — no useEffect + setState
  const filterOptions = useMemo(() => {
    if (
      !Array.isArray(crewUtilizationData) ||
      crewUtilizationData.length === 0
    ) {
      return {
        crewIds: [],
        ranks: [],
        crewTypes: [],
        crewStatuses: [],
        fleetTypes: [],
        bases: [],
      };
    }

    const crewIds = new Set();
    const ranks = new Set();
    const crewTypes = new Set();
    const crewStatuses = new Set();
    const fleetTypes = new Set();
    const bases = new Set();

    crewUtilizationData.forEach((item) => {
      if (item?.ID) crewIds.add(item.ID);
      if (item?.Rank) ranks.add(item.Rank);
      if (item?.CrewType) crewTypes.add(item.CrewType);
      if (item?.CrewStatus) crewStatuses.add(item.CrewStatus);
      if (item?.FleetType) fleetTypes.add(item.FleetType);
      if (item?.Base) bases.add(item.Base);
    });

    const sort = (set) => Array.from(set).sort((a, b) => a.localeCompare(b));
    return {
      crewIds: sort(crewIds),
      ranks: sort(ranks),
      crewTypes: sort(crewTypes),
      crewStatuses: sort(crewStatuses),
      fleetTypes: sort(fleetTypes),
      bases: sort(bases),
    };
  }, [crewUtilizationData]);

  // Debounced client-side filter notify
  const notifyFilterParent = useCallback(
    (updatedFilters) => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        if (
          Array.isArray(crewUtilizationData) &&
          crewUtilizationData.length > 0
        ) {
          onFilterChange(updatedFilters);
        }
      }, 300);
    },
    [onFilterChange, crewUtilizationData],
  );

  const handleCrewIdChange = useCallback(
    (_, newValue) => {
      const value = newValue || "";
      setLocalCrewId(value);
      setFilters((prev) => {
        const next = { ...prev, crewId: value };
        notifyFilterParent(next);
        return next;
      });
    },
    [notifyFilterParent],
  );

  const handleMultiFilterChange = useCallback(
    (key, newValue) => {
      setFilters((prev) => {
        const next = { ...prev, [key]: newValue };
        notifyFilterParent(next);
        return next;
      });
    },
    [notifyFilterParent],
  );

  // ✅ Only fires API call when BOTH dates are selected, or BOTH are cleared
  const handleDateChange = useCallback(
    (key, value) => {
      setFilters((prev) => {
        const next = { ...prev, [key]: value };

        const fromDate = next.fromDate;
        const toDate = next.toDate;

        // Both filled → tell parent to re-fetch with these exact date values
        if (fromDate && toDate) {
          onDateRangeReady({ fromDate, toDate });
        }

        // Both cleared → reset to no-date fetch
        if (!fromDate && !toDate) {
          onDateRangeReady({ fromDate: "", toDate: "" });
        }

        // One filled, one empty → do nothing yet (wait for the other)
        return next;
      });
    },
    [onDateRangeReady],
  );

  const resetFilters = useCallback(() => {
    setLocalCrewId("");
    const today = getTodayDate();
    const reset = {
      crewId: "",
      rank: [],
      crewType: [],
      crewStatus: [],
      fleetType: [],
      base: [],
      fromDate: today,
      toDate: today,
    };
    setFilters(reset);
    notifyFilterParent(reset);
    // Reset dates → re-fetch with today's date params
    onDateRangeReady({ fromDate: today, toDate: today });
  }, [notifyFilterParent, onDateRangeReady]);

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
      "& .MuiAutocomplete-endAdornment": { right: "8px" },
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
    {
      label: "Crew Type",
      options: filterOptions.crewTypes,
      key: "crewType",
      id: "crew-type-select",
    },
    {
      label: "Base",
      options: filterOptions.bases,
      key: "base",
      id: "base-select",
    },
    {
      label: "Rank",
      options: filterOptions.ranks,
      key: "rank",
      id: "rank-select",
    },
    {
      label: "Crew Status",
      options: filterOptions.crewStatuses,
      key: "crewStatus",
      id: "crew-status-select",
    },
    {
      label: "Fleet Type",
      options: filterOptions.fleetTypes,
      key: "fleetType",
      id: "fleet-type-select",
    },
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
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        borderRadius: "8px",
      }}
    >
      {/* Crew ID */}
      <Box sx={filterStyle}>
        <Autocomplete
          id="crew-id-select"
          options={filterOptions.crewIds}
          value={localCrewId}
          onChange={handleCrewIdChange}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Crew ID"
              variant="outlined"
              InputProps={{
                ...params.InputProps,
                endAdornment: <>{params.InputProps.endAdornment}</>,
              }}
            />
          )}
          size="small"
          freeSolo={false}
        />
      </Box>

      {/* Multi-select filters */}
      {filterConfigs.map(({ label, options, key, id }) => (
        <Box key={id} sx={autocompleteStyle}>
          <Autocomplete
            multiple
            id={id}
            options={options}
            value={filters[key]}
            onChange={(_, newValue) => handleMultiFilterChange(key, newValue)}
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
            limitTags={1}
          />
        </Box>
      ))}

      {/* From Date */}
      <Box sx={filterStyle}>
        <TextField
          type="date"
          label="From Date"
          value={filters.fromDate}
          onChange={(e) => handleDateChange("fromDate", e.target.value)}
          InputLabelProps={{ shrink: true }}
          inputProps={{ max: filters.toDate || undefined }}
          size="small"
          fullWidth
        />
      </Box>

      {/* To Date */}
      <Box sx={filterStyle}>
        <TextField
          type="date"
          label="To Date"
          value={filters.toDate}
          onChange={(e) => handleDateChange("toDate", e.target.value)}
          InputLabelProps={{ shrink: true }}
          inputProps={{ min: filters.fromDate || undefined }}
          size="small"
          fullWidth
        />
      </Box>

      {/* Reset */}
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

export default CrewUtilizationFilter;
