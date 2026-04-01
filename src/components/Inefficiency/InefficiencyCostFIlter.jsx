import { useCallback, useEffect, useState } from "react";
import { Box, Button, Autocomplete, TextField, Chip } from "@mui/material";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

const InefficiencyCostFilter = ({
  onFilterChange,
  crewListData = [],
}) => {
  const formatDateToMonthYear = useCallback((dateString) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return new Date().toLocaleString('en-US', {
          month: 'short',
          year: 'numeric',
        }); // e.g., "Jan 2025"
      }
      return date.toLocaleString('en-US', {
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return null;
    }
  }, []);

  const currentMonthYear = formatDateToMonthYear(new Date());

  const [filters, setFilters] = useState({
    crewType: ["FD"],
    rank: [],
    base: [],
    fleet: [],
    crewStatus: [],
    monthYear: [currentMonthYear],
    crewId: null,
    possibleReason: [], // Added possibleReason
  });

  const [filterOptions, setFilterOptions] = useState({
    crewTypes: [],
    ranks: [],
    bases: [],
    fleetTypes: [],
    crewStatuses: [],
    dateOptions: [],
    crewId: [],
    possibleReasons: [], // Added possibleReasons
  });

  useEffect(() => {
    if (crewListData?.length > 0) {
      const crewTypes = new Set();
      const ranks = new Set();
      const bases = new Set();
      const fleets = new Set();
      const crewStatuses = new Set();
      const dates = new Set();
      const crewIds = new Set();
      const possibleReasons = new Set(); // Added possibleReasons Set

      crewListData.forEach((item) => {
        if (item.ID) crewIds.add(item.ID);
        if (item.CrewType) crewTypes.add(item.CrewType);
        if (item.CrewRank) ranks.add(item.CrewRank);
        if (item.CrewBase) bases.add(item.CrewBase);
        if (item.FleetType) fleets.add(item.FleetType);
        if (item.CrewStatus) crewStatuses.add(item.CrewStatus);
        if (item.Month_Year) {
          const formattedDate = formatDateToMonthYear(item.Month_Year);
          if (formattedDate) dates.add(formattedDate);
        }
        if (item.PossibleReason) possibleReasons.add(item.PossibleReason); // Extract PossibleReason
      });

      setFilterOptions({
        crewTypes: Array.from(crewTypes).sort(),
        crewId: Array.from(crewIds).sort(),
        ranks: Array.from(ranks).sort(),
        bases: Array.from(bases).sort(),
        fleetTypes: Array.from(fleets).sort(),
        crewStatuses: Array.from(crewStatuses).sort(),
        dateOptions: Array.from(dates).sort((a, b) => {
          const dateA = new Date(a);
          const dateB = new Date(b);
          return dateB - dateA; // Newest first
        }),
        possibleReasons: Array.from(possibleReasons).sort(),
      });
    }
  }, [crewListData, formatDateToMonthYear]);

  const handleFilterChange = useCallback(
    (key, newValue) => {
      setFilters((prev) => {
        const updatedFilters = {
          ...prev,
          crewType: prev.crewType || [],
          rank: prev.rank || [],
          base: prev.base || [],
          fleet: prev.fleet || [],
          crewStatus: prev.crewStatus || [],
          monthYear: prev.monthYear || [formatDateToMonthYear(new Date())],
          crewId: prev.crewId || null,
          possibleReason: prev.possibleReason || [], // Added possibleReason
          [key]: newValue ?? (key === "crewId" ? null : []),
        };
        onFilterChange(updatedFilters);
        return updatedFilters;
      });
    },
    [onFilterChange, formatDateToMonthYear]
  );

  const resetFilters = useCallback(() => {
    const defaultFilters = {
      crewType: ["FD"],
      rank: [],
      base: [],
      fleet: [],
      crewStatus: [],
      monthYear: [currentMonthYear],
      crewId: null,
      possibleReason: [], // Added possibleReason
    };
    setFilters(defaultFilters);
    onFilterChange(defaultFilters);
  }, [currentMonthYear, onFilterChange]);

  const filterConfigs = [
    {
      label: "Crew ID",
      value: filters.crewId,
      options: filterOptions.crewId,
      onChange: (newValue) => handleFilterChange("crewId", newValue),
      id: "crew-id-select",
      multiple: false,
    },
    {
      label: "Crew Type",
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
      options: filterOptions.crewStatuses,
      value: filters.crewStatus,
      onChange: (newValue) => handleFilterChange("crewStatus", newValue),
      id: "crew-status-select",
      multiple: true,
    },
 
    {
      label: "Possible Reason",
      options: filterOptions.possibleReasons,
      value: filters.possibleReason,
      onChange: (newValue) => handleFilterChange("possibleReason", newValue),
      id: "possible-reason-select",
      multiple: true,
    },
    {
      label: "Month Year",
      options: filterOptions.dateOptions,
      value: filters.monthYear,
      onChange: (newValue) => handleFilterChange("monthYear", newValue),
      id: "month-year-select",
      multiple: true,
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
        gap: 0.6,
        paddingTop: "8px",
        paddingBottom: "8px",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        borderRadius: "8px",
      }}
    >
      {filterConfigs.map(({ label, options, value, onChange, id, multiple }) => (
        <Box key={id} sx={{ height: "40px" }}>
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
                    height: "24px",
                    backgroundColor: "#ff6322",
                    color: "white",
                    "& .MuiChip-deleteIcon": {
                      color: "white",
                      "&:hover": { color: "#ffccbc" },
                    },
                  }}
                />
              ))
            }
            sx={{
              width: "200px",
              "& .MuiOutlinedInput-root": {
                height: "40px",
                padding: "0 8px",
                backgroundColor: "#fff",
                borderRadius: 2,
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
      ))}

      <Box sx={{ display: "flex", gap: 1, height: "40px" }}>
        <Button
          variant="outlined"
          onClick={resetFilters}
          startIcon={<RestartAltIcon />}
          sx={{
            height: "40px",
            width: "120px",
            borderColor: "#ff6322",
            color: "#ff6322",
            "&:hover": {
              borderColor: "#FF8C00",
              color: "#FF8C00",
            },
            fontFamily: "Montserrat",
          }}
        >
          Reset
        </Button>
      </Box>
    </Box>
  );
};

export default InefficiencyCostFilter;