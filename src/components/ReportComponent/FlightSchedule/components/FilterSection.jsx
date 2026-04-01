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
  flights,
  tailNos,
  departure,
  arrival,
  timezones,
  onApplyFilters,
}) => {
  const MIN_DATE = "2025-06-01";

  return (
    <Box sx={{ mt: 3 }}>
      <Grid container spacing={2}>
        {/* From Date */}
        <Grid size={{ xs:12, sm:6, md:3 }} >
          <TextField
            fullWidth
            label="From Date"
            type="date"
            value={filters.FromDate || ""}
            onChange={(e) => handleFilterChange("FromDate")(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{
              min: MIN_DATE,
              max: filters.ToDate || "",
            }}
          />
        </Grid>

        {/* To Date */}
        <Grid size={{ xs:12, sm:6, md:3 }} >
          <TextField
            fullWidth
            label="To Date"
            type="date"
            value={filters.ToDate || ""}
            onChange={(e) => handleFilterChange("ToDate")(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{
              min: filters.FromDate || "",
              // max: '' → allows future dates if needed
            }}
          />
        </Grid>

        {/* Timezone */}
        <Grid size={{ xs:12, sm:6, md:3 }} >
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

        {/* Flight No */}
        <Grid size={{ xs:12, sm:6, md:3 }} >
          <Autocomplete
            multiple
            options={flights}
            value={filters.Flight || []}
            onChange={(_, val) => handleFilterChange("Flight")(val)}
            renderInput={(params) => (
              <TextField {...params} label="Flight No" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
          />
        </Grid>

        {/* Aircraft Regn (Tail No) */}
        <Grid size={{ xs:12, sm:6, md:3 }} >
          <Autocomplete
            multiple
            options={tailNos}
            value={filters.TailNo || []}
            onChange={(_, val) => handleFilterChange("TailNo")(val)}
            renderInput={(params) => (
              <TextField {...params} label="Aircraft Regn" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
          />
        </Grid>

        {/* Departure */}
        <Grid size={{ xs:12, sm:6, md:3 }} >
          <Autocomplete
            multiple
            options={departure}
            value={filters.Departure || []}
            onChange={(_, val) => handleFilterChange("Departure")(val)}
            renderInput={(params) => (
              <TextField {...params} label="Departure" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
          />
        </Grid>

        {/* Arrival */}
        <Grid size={{ xs:12, sm:6, md:3 }} >
          <Autocomplete
            multiple
            options={arrival}
            value={filters.Arrival || []}
            onChange={(_, val) => handleFilterChange("Arrival")(val)}
            renderInput={(params) => <TextField {...params} label="Arrival" />}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
          />
        </Grid>
      </Grid>

      <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
        <Button
          variant="contained"
          startIcon={<FilterAltIcon />}
          onClick={onApplyFilters}
          sx={{ bgcolor: "#0097A7", "&:hover": { bgcolor: "#00838F" } }}
        >
          Apply Filters
        </Button>
      </Box>
    </Box>
  );
};

export default FilterSection;
