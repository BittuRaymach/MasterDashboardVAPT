import { useCallback, useEffect, useState } from "react";
import { Box, Button, Autocomplete, TextField, Chip } from "@mui/material";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

const OperationalStatisticsFilter = ({
  onFilterChange,
  crewGrossData = [],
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
  });

  const [filterOptions, setFilterOptions] = useState({
    crewTypes: [],
    ranks: [],
    bases: [],
    fleetTypes: [],
    crewStatuses: [],
    dateOptions: [],
  });

  useEffect(() => {
    if (crewGrossData?.length > 0) {
      const crewTypes = new Set();
      const ranks = new Set();
      const bases = new Set();
      const fleets = new Set();
      const crewStatuses = new Set();
      const dates = new Set();

      crewGrossData.forEach((item) => {
        if (item.CrewType) crewTypes.add(item.CrewType);
        if (item.CrewRank) ranks.add(item.CrewRank);
        if (item.CrewBase) bases.add(item.CrewBase);
        if (item.FleetType && item.FleetType !== "Cabin Crew(All Fleet)") {
          fleets.add(item.FleetType);
        }
        if (item.CrewStatus) crewStatuses.add(item.CrewStatus);
        if (item.MonthYear) {
          const formattedDate = formatDateToMonthYear(item.MonthYear);
          if (formattedDate) dates.add(formattedDate);
        }
      });

      setFilterOptions({
        crewTypes: Array.from(crewTypes).sort(),
        ranks: Array.from(ranks).sort(),
        bases: Array.from(bases).sort(),
        fleetTypes: Array.from(fleets).sort(),
        crewStatuses: Array.from(crewStatuses).sort(),
        dateOptions: Array.from(dates).sort(
          (a, b) => new Date(b) - new Date(a)
        ),
      });
    }
  }, [crewGrossData, formatDateToMonthYear]);

  const getFilteredRanks = useCallback((crewType, allRanks = []) => {
    if (!crewType) return allRanks;
    if (crewType === "FD") {
      return allRanks.filter((rank) => ["CP", "FO"].includes(rank));
    }
    if (crewType === "CC") {
      return allRanks.filter((rank) => ["CC", "SCC"].includes(rank));
    }
    return allRanks;
  }, []);

  const getFilteredCrewTypes = useCallback(
    (selectedRanks = [], allCrewTypes = []) => {
      if (!selectedRanks || selectedRanks.length === 0) return allCrewTypes;
      if (selectedRanks.some((r) => ["CP", "FO"].includes(r))) {
        return allCrewTypes.filter((ct) => ct === "FD");
      }
      if (selectedRanks.some((r) => ["CC", "SCC"].includes(r))) {
        return allCrewTypes.filter((ct) => ct === "CC");
      }
      return allCrewTypes;
    },
    []
  );

  const handleFilterChange = useCallback(
    (key, newValue) => {
      setFilters((prev) => {
        const updatedFilters = { ...prev };

        if (key === "crewType") {
          // Make crew type single choice
          updatedFilters.crewType = newValue ? [newValue] : ["FD"];
          updatedFilters.rank = []; // Reset rank when crew type changes

          // Handle fleet type for CC
          if (updatedFilters.crewType[0] === "CC") {
            updatedFilters.fleet = ["Cabin Crew(All Fleet)"];
          } else {
            updatedFilters.fleet = [];
          }
        } else if (key === "rank") {
          updatedFilters.rank = newValue || [];

          // Update crew type based on rank
          if (newValue?.some((r) => ["CP", "FO"].includes(r))) {
            updatedFilters.crewType = ["FD"];
            updatedFilters.fleet = [];
          } else if (newValue?.some((r) => ["CC", "SCC"].includes(r))) {
            updatedFilters.crewType = ["CC"];
            updatedFilters.fleet = ["Cabin Crew(All Fleet)"];
          }
        } else {
          updatedFilters[key] = newValue || [];
        }

        onFilterChange(updatedFilters);
        return updatedFilters;
      });
    },
    [onFilterChange]
  );

  const resetFilters = useCallback(() => {
    const defaultFilters = {
      crewType: ["FD"],
      rank: [],
      base: [],
      fleet: [],
      crewStatus: [],
      monthYear: [currentMonthYear],
    };
    setFilters(defaultFilters);
    onFilterChange(defaultFilters);
  }, [currentMonthYear, onFilterChange]);

  const filterConfigs = [
    {
      label: "Crew Type",
      options: getFilteredCrewTypes(filters.rank, filterOptions.crewTypes),
      value: filters.crewType[0],
      onChange: (newValue) => handleFilterChange("crewType", newValue),
      id: "crew-type-select",
      multiple: false,
    },
    {
      label: "Rank",
      options: getFilteredRanks(filters.crewType[0], filterOptions.ranks),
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
      disabled: filters.crewType[0] === "CC",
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
      label: "Month Year",
      options: filterOptions.dateOptions,
      value: filters.monthYear,
      onChange: (newValue) => handleFilterChange("monthYear", newValue),
      id: "month-year-select",
      multiple: false,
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
        gap: 2,
        paddingTop: "8px",
        paddingBottom: "8px",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        borderRadius: "8px",
      }}
    >
      {filterConfigs.map(
        ({ label, options, value, onChange, id, disabled, multiple }) => (
          <Box key={id} sx={{ height: "40px" }}>
            <Autocomplete
              multiple={multiple}
              id={id}
              options={options || []}
              value={value || (multiple ? [] : null)}
              onChange={(_, newValue) => onChange(newValue)}
              disabled={disabled}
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
        )
      )}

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

export default OperationalStatisticsFilter;
