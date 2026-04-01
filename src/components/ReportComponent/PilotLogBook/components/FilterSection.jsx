import { useState } from "react";
import {
  Box,
  Grid,
  TextField,
  Button
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";

const FilterSection = ({
  filters,
  handleFilterChange,
  onApplyFilters
}) => {
  const [crewIdError, setCrewIdError] = useState(false);

  const handleCrewIdChange = (event) => {
    let value = event.target.value.replace(/\D/g, "");
    if (value && value.length !== 8) {
      setCrewIdError(true);
    } else {
      setCrewIdError(false);
    }
    handleFilterChange("CrewID")(value);
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2}>
        {/* CrewID Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <TextField
            fullWidth
            label="Crew ID"
            value={filters.CrewID || ""}
            onChange={handleCrewIdChange}
            error={crewIdError}
            helperText={crewIdError ? "Must be 8 digits" : ""}
            placeholder="Enter 8-digit Staff ID"
          />
        </Grid>

        {/* From Date Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <TextField
            fullWidth
            label="From Date"
            type="date"
            value={filters.FromDate || ""}
            onChange={(e) => handleFilterChange("FromDate")(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        {/* To Date Filter */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <TextField
            fullWidth
            label="To Date"
            type="date"
            value={filters.ToDate || ""}
            onChange={(e) => handleFilterChange("ToDate")(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
      </Grid>

      {/* Apply Filters Button */}
      <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
        <Button
          variant="contained"
          startIcon={<FilterAltIcon />}
          onClick={onApplyFilters}
          sx={{
            bgcolor: "#0097A7",
            "&:hover": {
              bgcolor: "#00838F"
            },
            fontFamily: "Montserrat"
          }}
        >
          Apply Filters
        </Button>
      </Box>
    </Box>
  );
};

export default FilterSection;