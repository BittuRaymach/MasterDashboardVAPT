import { useState } from "react";
import {
  Box,
  Grid,
  TextField,
  Autocomplete,
  Chip,
  Button,
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";

const FilterSection = ({
  filters,
  handleFilterChange,
  crewTypes,
  suspiciousDHCodes, // Add new prop for Suspicious DH Codes
  onApplyFilters,
}) => {
  const [monthYearError, setMonthYearError] = useState(false);

  // Get current date to limit month selection to January onward
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();

  // Create min date (January of current year)
  const minDate = `${currentYear}-01`;

  // Check if apply button should be disabled
  const isApplyDisabled = !filters.MonthYear || monthYearError;

  const handleMonthYearChange = (event) => {
    const value = event.target.value;
    // Validate YYYY-MM format
    const regex = /^\d{4}-\d{2}$/;
    if (!value) {
      setMonthYearError(true);
    } else if (!regex.test(value)) {
      setMonthYearError(true);
    } else {
      setMonthYearError(false);
    }
    handleFilterChange("MonthYear")(value);
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2} alignItems="flex-end">
        {/* MonthYear Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <TextField
            fullWidth
            label="Month & Year *"
            type="month"
            value={filters.MonthYear || ""}
            onChange={handleMonthYearChange}
            InputLabelProps={{ shrink: true }}
            inputProps={{
              min: minDate,
            }}
            error={monthYearError}
            helperText={monthYearError ? "Month & Year is required" : ""}
            required
          />
        </Grid>

        {/* CrewType Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <Autocomplete
            multiple
            options={crewTypes}
            value={filters.CrewType || []}
            onChange={(_, newValue) => handleFilterChange("CrewType")(newValue)}
            renderInput={(params) => <TextField {...params} label="Crew Type" />}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  label={option}
                  {...getTagProps({ index })}
                  key={option}
                />
              ))
            }
          />
        </Grid>

        {/* Suspicious DH Code Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <Autocomplete
            multiple
            options={suspiciousDHCodes}
            value={filters.SuspiciousDHCode || []}
            onChange={(_, newValue) =>
              handleFilterChange("SuspiciousDHCode")(newValue)
            }
            renderInput={(params) => (
              <TextField {...params} label="Suspicious DH Code" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  label={option}
                  {...getTagProps({ index })}
                  key={option}
                />
              ))
            }
          />
        </Grid>

        {/* Apply Filters Button */}
        <Grid size={{ xs: 12, sm: 3 }}>
            <Button
            fullWidth
            variant="contained"
            startIcon={<FilterAltIcon />}
            onClick={onApplyFilters}
            disabled={isApplyDisabled}
            sx={{
              height: "56px", // Match TextField height
              bgcolor: "#0097A7",
              "&:hover": {
                bgcolor: "#00838F",
              },
              fontFamily: "Montserrat",
              "&.Mui-disabled": {
                bgcolor: "#cccccc",
                color: "#666666",
              },
            }}
          >
            Apply Filters
          </Button>
        </Grid>

      </Grid>
    </Box>
  );
};

export default FilterSection;