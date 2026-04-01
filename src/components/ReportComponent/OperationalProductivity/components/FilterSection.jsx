import {
  Box,
  Grid,
  TextField,
  Autocomplete,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Button,
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";

const FilterSection = ({
  filters,
  handleFilterChange,
  ranks,
  fleetTypes,
  bases,
  designations,
  onApplyFilters
}) => {
  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2}>
        {/* MonthYear Filter - Mandatory */}
        <Grid size={{ xs:12, sm:6, md:3, }}>
          <TextField
            fullWidth
            label="Month Year"
            type="month"
            value={filters.MonthYear || ""}
            onChange={(e) => handleFilterChange("MonthYear")(e.target.value)}
            required
            InputLabelProps={{
              shrink: true,
            }}
          />
        </Grid>

        {/* CrewType Filter - Optional */}
        <Grid size={{ xs:12, sm:6, md:3, }}>
          <FormControl fullWidth>
            <InputLabel>Crew Type</InputLabel>
            <Select
              value={filters.CrewType || ""}
              onChange={(e) => handleFilterChange("CrewType")(e.target.value)}
            >
              <MenuItem value="">
                <em>None</em>
              </MenuItem>
              <MenuItem value="CC">CC</MenuItem>
              <MenuItem value="FD">FD</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Rank Filter - Optional */}
        <Grid size={{ xs:12, sm:6, md:3, }}>
          <Autocomplete
            multiple
            options={ranks}
            value={filters.Rank || []}
            onChange={(_, newValue) => handleFilterChange("Rank")(newValue)}
            renderInput={(params) => (
              <TextField 
                {...params} 
                label="Rank"
              />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  label={option}
                  {...getTagProps({ index })}
                  key={option}
                  sx={{
                    backgroundColor: "#0097A7",
                    color: "white",
                    "& .MuiChip-deleteIcon": {
                      color: "white",
                      "&:hover": { color: "#ff4444" }
                    }
                  }}
                />
              ))
            }
          />
        </Grid>

        {/* Base Filter - Optional */}
        <Grid size={{ xs:12, sm:6, md:3, }}>
          <Autocomplete
            multiple
            options={bases}
            value={filters.Base || []}
            onChange={(_, newValue) => handleFilterChange("Base")(newValue)}
            renderInput={(params) => (
              <TextField 
                {...params} 
                label="Base"
              />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  label={option}
                  {...getTagProps({ index })}
                  key={option}
                  sx={{
                    backgroundColor: "#0097A7",
                    color: "white",
                    "& .MuiChip-deleteIcon": {
                      color: "white",
                      "&:hover": { color: "#ff4444" }
                    }
                  }}
                />
              ))
            }
          />
        </Grid>

        {/* Designation Filter - Mandatory */}
        <Grid size={{ xs:12, sm:6, md:3, }}>
          <Autocomplete
            multiple
            options={designations}
            value={filters.Designation}
            onChange={(_, newValue) => handleFilterChange("Designation")(newValue)}
            renderInput={(params) => (
              <TextField 
                {...params} 
                label="Designation"
              />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  label={option}
                  {...getTagProps({ index })}
                  key={option}
                  sx={{
                    backgroundColor: "#0097A7",
                    color: "white",
                    "& .MuiChip-deleteIcon": {
                      color: "white",
                      "&:hover": { color: "#ff4444" }
                    }
                  }}
                />
              ))
            }
          />
        </Grid>

        {/* FleetType Filter - Optional */}
        <Grid size={{ xs:12, sm:6, md:3, }}>
          <Autocomplete
            multiple
            options={fleetTypes}
            value={filters.FleetType || []}
            onChange={(_, newValue) => handleFilterChange("FleetType")(newValue)}
            renderInput={(params) => (
              <TextField 
                {...params} 
                label="Fleet Type"
              />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  label={option}
                  {...getTagProps({ index })}
                  key={option}
                  sx={{
                    backgroundColor: "#0097A7",
                    color: "white",
                    "& .MuiChip-deleteIcon": {
                      color: "white",
                      "&:hover": { color: "#ff4444" }
                    }
                  }}
                />
              ))
            }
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