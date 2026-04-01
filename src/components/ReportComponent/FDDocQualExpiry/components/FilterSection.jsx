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
  ranks,
  fleetTypes,
  bases,
  designations,
  docTypes,
  qualTypes,
  docQualStatuses,
  rosterCodes,
  crewTypes,
  onApplyFilters,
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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

        {/* CrewType Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={crewTypes}
            value={filters.CrewType || []}
            onChange={(_, newValue) => handleFilterChange("CrewType")(newValue)}
            renderInput={(params) => (
              <TextField {...params} label="Crew Type" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
          />
        </Grid>

        {/* Rank Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={ranks}
            value={filters.Rank || []}
            onChange={(_, newValue) => handleFilterChange("Rank")(newValue)}
            renderInput={(params) => <TextField {...params} label="Rank" />}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
          />
        </Grid>

        {/* FleetType Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={fleetTypes}
            value={filters.FleetType || []}
            onChange={(_, newValue) =>
              handleFilterChange("FleetType")(newValue)
            }
            renderInput={(params) => (
              <TextField {...params} label="Fleet Type" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
          />
        </Grid>

        {/* Base Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={bases}
            value={filters.Base || []}
            onChange={(_, newValue) => handleFilterChange("Base")(newValue)}
            renderInput={(params) => <TextField {...params} label="Base" />}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
          />
        </Grid>

        {/* CrewStatus Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={designations}
            value={filters.Designation || []}
            onChange={(_, newValue) =>
              handleFilterChange("Designation")(newValue)
            }
            renderInput={(params) => (
              <TextField {...params} label="Designation" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
          />
        </Grid>

        {/* DocType Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={docTypes || []}
            value={filters.FD_DocType || []}
            onChange={(_, newValue) => handleFilterChange("FD_DocType")(newValue)}
            renderInput={(params) => (
              <TextField {...params} label="Document Type" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
            disableCloseOnSelect
            getOptionLabel={(option) => option}
          />
        </Grid>

        {/* QualType Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={qualTypes || []}
            value={filters.FD_QualType || []}
            onChange={(_, newValue) => handleFilterChange("FD_QualType")(newValue)}
            renderInput={(params) => (
              <TextField {...params} label="Qualification Type" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
            disableCloseOnSelect
            getOptionLabel={(option) => option}
          />
        </Grid>

        {/* Doc_QualStatus Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={docQualStatuses || []}
            value={filters.Doc_QualStatus || []}
            onChange={(_, newValue) =>
              handleFilterChange("Doc_QualStatus")(newValue)
            }
            renderInput={(params) => <TextField {...params} label="Status" />}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
              ))
            }
            disableCloseOnSelect
            getOptionLabel={(option) => option}
          />
        </Grid>

        {/* RosterCode Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={rosterCodes}
            value={filters.RosterCode || []}
            onChange={(_, newValue) =>
              handleFilterChange("RosterCode")(newValue)
            }
            renderInput={(params) => (
              <TextField {...params} label="Roster Code" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} />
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
