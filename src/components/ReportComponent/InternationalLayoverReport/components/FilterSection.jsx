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
  FormHelperText,
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";

const FilterSection = ({ filters, handleFilterChange, onApplyFilters }) => {
  const [monthYearError, setMonthYearError] = useState(false);
  const [crewTypeError, setCrewTypeError] = useState(false);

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

    // Validate CrewType
    if (field === "CrewType") {
      setCrewTypeError(newValue.length === 0);
    }

    handleFilterChange(field)(newValue);
  };

  const crewTypes = ["FD", "CC"];

  // Enable/disable filters based on MonthYear
  const isApplyDisabled =
    !filters.MonthYear ||
    monthYearError ||
    !filters.CrewType ||
    filters.CrewType.length === 0 ||
    crewTypeError;
  const areFiltersDisabled = !filters.MonthYear || monthYearError;

  // Get minimum date (September 2025)
  const getMinDate = () => {
    return "2025-09";
  };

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
            inputProps={{
              min: getMinDate(),
            }}
            error={monthYearError}
            helperText={monthYearError ? "Month & Year is required" : ""}
            required
          />
        </Grid>

        {/* CrewType Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <FormControl fullWidth error={crewTypeError}>
            <InputLabel>Crew Type *</InputLabel>
            <Select
              multiple
              value={filters.CrewType || []}
              onChange={handleMultiSelectChange("CrewType", crewTypes)}
              label="Crew Type *"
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
            {crewTypeError && (
              <FormHelperText>Crew Type is required</FormHelperText>
            )}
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
