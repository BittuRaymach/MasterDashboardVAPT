import { useState } from "react";
import {
  Box,
  Grid,
  TextField,
  Autocomplete,
  Chip,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";

const FilterSection = ({
  filters,
  handleFilterChange,
  ranks,
  fleetTypes,
  bases,
  designations,
  trainingTypes,
  timezones,
  onApplyFilters,
}) => {
  const [crewIdError, setCrewIdError] = useState(false);

  const handleCrewIdChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 8);
    setCrewIdError(value && value.length !== 8);
    handleFilterChange("CrewID")(value);
  };

  // Helper to format date for input field
  const formatDateForInput = (dateString) => {
    if (!dateString) return "";
    // Ensure the date is in YYYY-MM-DD format
    const date = new Date(dateString);
    return date.toISOString().split("T")[0];
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2}>
        {/* From Date */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            fullWidth
            label="From Date"
            type="date"
            value={formatDateForInput(filters.FromDate)}
            onChange={(e) => handleFilterChange("FromDate")(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: formatDateForInput(filters.ToDate) }}
          />
        </Grid>

        {/* To Date */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            fullWidth
            label="To Date"
            type="date"
            value={formatDateForInput(filters.ToDate)}
            onChange={(e) => handleFilterChange("ToDate")(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{ min: formatDateForInput(filters.FromDate) }}
          />
        </Grid>

        {/* Timezone – UTC selected by default */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Timezone</InputLabel>
            <Select
              value={filters.Timezone || "UTC"}
              label="Timezone"
              onChange={(e) => handleFilterChange("Timezone")(e.target.value)}
            >
              {timezones.map((tz) => (
                <MenuItem key={tz} value={tz}>
                  {tz}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Crew ID */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            fullWidth
            label="Crew ID"
            value={filters.CrewID || ""}
            onChange={handleCrewIdChange}
            error={crewIdError}
            helperText={crewIdError ? "Enter 8 digits" : "8-digit Staff ID"}
            inputProps={{ maxLength: 8 }}
          />
        </Grid>

        {/* Rank */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={ranks}
            value={filters.Rank || []}
            onChange={(_, v) => handleFilterChange("Rank")(v)}
            renderInput={(params) => <TextField {...params} label="Rank" />}
            renderTags={(tags, getTagProps) =>
              tags.map((opt, i) => (
                <Chip label={opt} {...getTagProps({ i })} key={opt} />
              ))
            }
          />
        </Grid>

        {/* Fleet Type */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={fleetTypes}
            value={filters.FleetType || []}
            onChange={(_, v) => handleFilterChange("FleetType")(v)}
            renderInput={(params) => (
              <TextField {...params} label="Fleet Type" />
            )}
            renderTags={(tags, getTagProps) =>
              tags.map((opt, i) => (
                <Chip label={opt} {...getTagProps({ i })} key={opt} />
              ))
            }
          />
        </Grid>

        {/* Base */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={bases}
            value={filters.Base || []}
            onChange={(_, v) => handleFilterChange("Base")(v)}
            renderInput={(params) => <TextField {...params} label="Base" />}
            renderTags={(tags, getTagProps) =>
              tags.map((opt, i) => (
                <Chip label={opt} {...getTagProps({ i })} key={opt} />
              ))
            }
          />
        </Grid>

        {/* Designation */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={designations}
            value={filters.Designation || []}
            onChange={(_, v) => handleFilterChange("Designation")(v)}
            renderInput={(params) => (
              <TextField {...params} label="Designation" />
            )}
            renderTags={(tags, getTagProps) =>
              tags.map((opt, i) => (
                <Chip label={opt} {...getTagProps({ i })} key={opt} />
              ))
            }
          />
        </Grid>

        {/* Training Type */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={trainingTypes}
            value={filters.TrainingType || []}
            onChange={(_, v) => handleFilterChange("TrainingType")(v)}
            renderInput={(params) => (
              <TextField {...params} label="Training Type" />
            )}
            renderTags={(tags, getTagProps) =>
              tags.map((opt, i) => (
                <Chip label={opt} {...getTagProps({ i })} key={opt} />
              ))
            }
          />
        </Grid>
      </Grid>

      <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
        <Button
          variant="contained"
          startIcon={<FilterAltIcon />}
          onClick={onApplyFilters}
          sx={{
            bgcolor: "#0097A7",
            "&:hover": { bgcolor: "#00838F" },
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
