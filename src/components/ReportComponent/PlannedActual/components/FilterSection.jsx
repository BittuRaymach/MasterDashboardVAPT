import { useState } from "react";
import {
  Box,
  Grid,
  TextField,
  Button,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Chip,
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";

const FilterSection = ({ filters, handleFilterChange, onApplyFilters }) => {
  const [crewIdError, setCrewIdError] = useState(false);
  const [monthYearError, setMonthYearError] = useState(false);

  const handleCrewIdChange = (event) => {
    let value = event.target.value.replace(/\D/g, "");
    if (value && value.length !== 8) {
      setCrewIdError(true);
    } else {
      setCrewIdError(false);
    }
    handleFilterChange("CrewID")(value);
  };

  // Validate Month & Year on change
  const handleMonthYearChange = (event) => {
    const value = event.target.value;
    setMonthYearError(!value); // Set error if value is empty
    handleFilterChange("MonthYear")(value);
  };

  // Handle multi-select changes
  const handleMultiSelectChange = (field, allOptions) => (event) => {
    const value = event.target.value;
    // If "All" is selected, set the filter to all available options; otherwise, use selected values
    const newValue = value.includes("")
      ? allOptions
      : value.filter((v) => v !== "");
    handleFilterChange(field)(newValue);
  };

  const crewTypes = ["FD", "CC"];
  const ranks = ["CP", "FO", "CC", "SCC", "GI"];
  const bases = [
    "BBI",
    "BLR",
    "BOM",
    "CCJ",
    "CCU",
    "COK",
    "CNN",
    "DEL",
    "HYD",
    "IXE",
    "JAI",
    "LKO",
    "MAA",
    "TRV",
    "TRZ",
  ];
  const fleetTypes = ["32F", "737", "32F,737"];
  const crewStatuses = ["DE", "Expat Line Crew", "Line Crew", "LTC", "TRI"];

  // Enable/disable filters based on MonthYear
  const isApplyDisabled = !filters.MonthYear || monthYearError;
  const areFiltersDisabled = !filters.MonthYear || monthYearError;

  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2}>
        {/* Month & Year Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <TextField
            fullWidth
            label="Month & Year *"
            type="month"
            value={filters.MonthYear || ""}
            onChange={handleMonthYearChange}
            InputLabelProps={{ shrink: true }}
            error={monthYearError}
            helperText={monthYearError ? "Month & Year is required" : ""}
            required
          />
        </Grid>

        {/* Crew ID Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <TextField
            fullWidth
            label="Crew ID"
            value={filters.CrewID || ""}
            onChange={handleCrewIdChange}
            error={crewIdError}
            helperText={crewIdError ? "Must be 8 digits" : ""}
            placeholder="Enter 8-digit Crew ID"
            disabled={areFiltersDisabled}
          />
        </Grid>

        {/* CrewType Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Crew Type</InputLabel>
            <Select
              multiple
              value={filters.CrewType || []}
              onChange={handleMultiSelectChange("CrewType", crewTypes)}
              label="Crew Type"
              renderValue={(selected) => (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.length === crewTypes.length ? (
                    <Chip label="All" />
                  ) : (
                    selected.map((value) => <Chip key={value} label={value} />)
                  )}
                </Box>
              )}
              disabled={areFiltersDisabled}
            >
              <MenuItem value="">All</MenuItem>
              {crewTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Rank Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Rank</InputLabel>
            <Select
              multiple
              value={filters.Rank || []}
              onChange={handleMultiSelectChange("Rank", ranks)}
              label="Rank"
              renderValue={(selected) => (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.length === ranks.length ? (
                    <Chip label="All" />
                  ) : (
                    selected.map((value) => <Chip key={value} label={value} />)
                  )}
                </Box>
              )}
              disabled={areFiltersDisabled}
            >
              <MenuItem value="">All</MenuItem>
              {ranks.map((rank) => (
                <MenuItem key={rank} value={rank}>
                  {rank}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Base Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Base</InputLabel>
            <Select
              multiple
              value={filters.Base || []}
              onChange={handleMultiSelectChange("Base", bases)}
              label="Base"
              renderValue={(selected) => (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.length === bases.length ? (
                    <Chip label="All" />
                  ) : (
                    selected.map((value) => <Chip key={value} label={value} />)
                  )}
                </Box>
              )}
              disabled={areFiltersDisabled}
            >
              <MenuItem value="">All</MenuItem>
              {bases.map((base) => (
                <MenuItem key={base} value={base}>
                  {base}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* FleetType Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Fleet Type</InputLabel>
            <Select
              multiple
              value={filters.FleetType || []}
              onChange={handleMultiSelectChange("FleetType", fleetTypes)}
              label="Fleet Type"
              renderValue={(selected) => (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.length === fleetTypes.length ? (
                    <Chip label="All" />
                  ) : (
                    selected.map((value) => <Chip key={value} label={value} />)
                  )}
                </Box>
              )}
              disabled={areFiltersDisabled}
            >
              <MenuItem value="">All</MenuItem>
              {fleetTypes.map((fleet) => (
                <MenuItem key={fleet} value={fleet}>
                  {fleet}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* CrewStatus Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Crew Status</InputLabel>
            <Select
              multiple
              value={filters.CrewStatus || []}
              onChange={handleMultiSelectChange("CrewStatus", crewStatuses)}
              label="Crew Status"
              renderValue={(selected) => (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.length === crewStatuses.length ? (
                    <Chip label="All" />
                  ) : (
                    selected.map((value) => <Chip key={value} label={value} />)
                  )}
                </Box>
              )}
              disabled={areFiltersDisabled}
            >
              <MenuItem value="">All</MenuItem>
              {crewStatuses.map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {/* Apply Filters Button */}
      <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
        <Button
          variant="contained"
          startIcon={<FilterAltIcon />}
          onClick={onApplyFilters}
          disabled={isApplyDisabled}
          sx={{
            bgcolor: "#0097A7",
            "&:hover": {
              bgcolor: "#00838F",
            },
            fontFamily: "Montserrat",
          }}
        >
          Apply Filters
        </Button>
      </Box>
    </Box>
  );
};

export default FilterSection;
