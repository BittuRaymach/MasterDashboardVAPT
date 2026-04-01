import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Autocomplete,
  TextField,
  Chip
} from "@mui/material";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

const LeaveSinceOctoberFilter = ({ onFilterChange, leaveRosterData = [] }) => {
  const [filters, setFilters] = useState({
    crewId: null, // Changed to null for single-select Autocomplete
    rank: [],
    base: [],
    fleet: [],
    crewStatus: [],
    leaveCode: []
  });

  // Extract filter options from Leave Roster Data
  const [filterOptions, setFilterOptions] = useState({
    crewIds: [], // Added for Crew ID options
    ranks: [],
    bases: [],
    fleetTypes: [],
    crewStatuses: [],
    leaveCodes: []
  });

  // Update filter options based on Leave Roster Data
  useEffect(() => {
    if (leaveRosterData.length > 0) {
      const crewIds = new Set();
      const bases = new Set();
      const fleets = new Set();
      const ranks = new Set();
      const statuses = new Set();
      const leaveCodes = new Set();

      leaveRosterData.forEach((item) => {
        if (item.ID) crewIds.add(item.ID); // Extract CrewID
        if (item.Base) bases.add(item.Base);
        if (item.FleetType) fleets.add(item.FleetType);
        if (item.Rank) ranks.add(item.Rank);
        if (item.CrewStatus) statuses.add(item.CrewStatus);
        if (item.LeaveCode) leaveCodes.add(item.LeaveCode);
      });

      setFilterOptions({
        crewIds: Array.from(crewIds).sort(), // Sort Crew IDs
        bases: Array.from(bases).sort(),
        fleetTypes: Array.from(fleets).sort(),
        ranks: Array.from(ranks).sort(),
        crewStatuses: Array.from(statuses).sort(),
        leaveCodes: Array.from(leaveCodes).sort()
      });
    }
  }, [leaveRosterData]);

  // Apply filters whenever they change
  useEffect(() => {
    onFilterChange(filters);
  }, [filters, onFilterChange]);

  const handleFilterChange = (key, newValue) => {
    setFilters(prev => ({ ...prev, [key]: newValue }));
  };

  const resetFilters = () => {
    setFilters({
      crewId: null, // Reset to null for Autocomplete
      rank: [],
      base: [],
      fleet: [],
      crewStatus: [],
      leaveCode: []
    });
  };

  const filterStyle = {
    height: "40px",
    width: "200px",
    flexShrink: 0,
    fontFamily: "Montserrat",
    borderRadius: 2,
    backgroundColor: "#fff"
  };

  const autocompleteStyle = {
    width: "200px",
    "& .MuiOutlinedInput-root": {
      height: "40px",
      padding: "0 8px",
      backgroundColor: "#fff",
      borderRadius: 2,
      "& .MuiAutocomplete-input": {
        padding: "0 !important",
        fontSize: "0.875rem",
        fontFamily: "Montserrat"
      },
      "& .MuiAutocomplete-endAdornment": {
        right: "8px"
      },
      "& .MuiAutocomplete-tag": {
        height: "24px",
        maxWidth: "calc(100% - 20px)"
      }
    }
  };

  const filterConfigs = [
    {
      label: "Crew ID",
      options: filterOptions.crewIds,
      value: filters.crewId,
      onChange: (newValue) => handleFilterChange("crewId", newValue),
      id: "crew-id-select",
      multiple: false // Single selection for Crew ID
    },
    {
      label: "Rank",
      options: filterOptions.ranks,
      value: filters.rank,
      onChange: (newValue) => handleFilterChange("rank", newValue),
      id: "rank-select",
      multiple: true
    },
    {
      label: "Base",
      options: filterOptions.bases,
      value: filters.base,
      onChange: (newValue) => handleFilterChange("base", newValue),
      id: "base-select",
      multiple: true
    },
    {
      label: "Fleet Type",
      options: filterOptions.fleetTypes,
      value: filters.fleet,
      onChange: (newValue) => handleFilterChange("fleet", newValue),
      id: "fleet-select",
      multiple: true
    },
    {
      label: "Crew Status",
      options: filterOptions.crewStatuses,
      value: filters.crewStatus,
      onChange: (newValue) => handleFilterChange("crewStatus", newValue),
      id: "crew-status-select",
      multiple: true
    },
    {
      label: "Leave Code",
      options: filterOptions.leaveCodes,
      value: filters.leaveCode,
      onChange: (newValue) => handleFilterChange("leaveCode", newValue),
      id: "leave-code-select",
      multiple: true
    }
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
        paddingBottom: "8px"
      }}
    >
      {/* Filters - Autocomplete */}
      {filterConfigs.map(({ label, options, value, onChange, id, multiple }) => (
        <Box key={id} sx={{ ...filterStyle }}>
          <Autocomplete
            multiple={multiple}
            id={id}
            options={options}
            value={value || (multiple ? [] : null)} // Handle null for single-select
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
                      "&:hover": { color: "#ffccbc" }
                    }
                  }}
                />
              ))
            }
            sx={autocompleteStyle}
            size="small"
            disableCloseOnSelect={multiple}
            limitTags={1}
          />
        </Box>
      ))}

      {/* Action Buttons */}
      <Box sx={{ display: "flex", gap: 1, height: "40px" }}>
        <Button
          variant="contained"
          onClick={resetFilters}
          startIcon={<RestartAltIcon />}
          sx={{
            height: "40px",
            width: "120px",
            backgroundColor: "#ff6322",
            "&:hover": { backgroundColor: "#FF8C00" },
            fontFamily: "Montserrat"
          }}
        >
          Reset
        </Button>
      </Box>
    </Box>
  );
};

export default LeaveSinceOctoberFilter;