import {
  Box,
  Grid,
  Autocomplete,
  TextField,
  Button,
  Chip,
  Typography,
} from "@mui/material";
import { Cancel } from "@mui/icons-material";
import { useMemo } from "react";

const Filters = ({
  filters,
  setFilters,
  resetFilters,
  filterOptions,
  SpecialQualsLastUpdate,
}) => {
  // Memoize styles
  const styles = useMemo(
    () => ({
      loadDate: {
        display: "flex",
        justifyContent: "end",
        alignItems: "center",
        marginTop: 1,
        fontFamily: "Montserrat",
        marginBottom: -2,
      },
    }),
    []
  );

  // Custom chip component for selected items
  const CustomChip = ({ label, onDelete, ...other }) => (
    <Chip
      {...other}
      label={label}
      deleteIcon={<Cancel onMouseDown={(event) => event.stopPropagation()} />}
      onDelete={onDelete}
      sx={{
        height: 24,
        fontSize: "0.75rem",
        backgroundColor: "#e3f2fd",
        color: "#1976d2",
        "& .MuiChip-deleteIcon": {
          color: "#1976d2",
          fontSize: "0.8rem",
          "&:hover": {
            color: "#0d47a1",
          },
        },
      }}
    />
  );

  return (
    <Box
      sx={{
        p: 3,
        mb: 3,
        borderRadius: 2,
        backgroundColor: "white",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
        fontFamily: "Montserrat, sans-serif",
        border: "1px solid #e0e0e0",
      }}
    >
      <Grid container spacing={2.5} alignItems="flex-start">
        {[
          { label: "Crew ID", key: "crewId", options: filterOptions.crewIds },
          { label: "Base", key: "base", options: filterOptions.bases },
          { label: "Rank", key: "rank", options: filterOptions.ranks },
          { label: "Fleet", key: "fleet", options: filterOptions.fleets },
        ].map(({ label, key, options }) => (
          <Grid size={{ xs: 12, sm: 2.7, md: 2.7 }} key={key}>
            <Autocomplete
              multiple
              options={options}
              value={filters[key]}
              onChange={(event, newValue) =>
                setFilters({ ...filters, [key]: newValue })
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={label}
                  variant="outlined"
                  size="small"
                  sx={{
                    fontFamily: "Montserrat, sans-serif",
                    "& .MuiOutlinedInput-root": {
                      minHeight: "40px",
                      alignItems: "center",
                      paddingTop: "4px",
                      paddingBottom: "4px",
                    },
                    "& .MuiInputLabel-root": {
                      fontFamily: "Montserrat, sans-serif",
                      fontSize: "0.875rem",
                    },
                    "& .MuiOutlinedInput-input": {
                      padding: "8px 8px 8px 14px",
                      fontSize: "0.875rem",
                    },
                  }}
                />
              )}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <CustomChip
                    key={option}
                    label={option}
                    {...getTagProps({ index })}
                  />
                ))
              }
              sx={{
                "& .MuiAutocomplete-tag": {
                  margin: "2px",
                },
                "& .MuiAutocomplete-inputRoot": {
                  minHeight: "40px",
                  padding: "2px 4px",
                },
              }}
            />
          </Grid>
        ))}
        <Grid
          size={{ xs: 12, sm: 1, md: 1.2 }}
          display="flex"
          alignItems="flex-start"
        >
          <Button
            variant="contained"
            onClick={resetFilters}
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              fontWeight: 600,
              fontFamily: "Montserrat, sans-serif",
              py: 1.2,
              px: 2,
              borderRadius: 2,
              boxShadow: "0 4px 15px rgba(102, 126, 234, 0.3)",
              border: "none",
              transition: "all 0.3s ease-in-out",
              "&:hover": {
                boxShadow: "0 6px 20px rgba(102, 126, 234, 0.4)",
                transform: "translateY(-2px)",
              },
              width: "100%",
              height: "40px",
              fontSize: "0.875rem",
            }}
          >
            Reset
          </Button>
        </Grid>
      </Grid>
      <Box sx={styles.loadDate}>
        <Typography
          variant="body"
          sx={{
            color: "#f57447",
            marginRight: 2,
            fontFamily: "Montserrat",
            textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
          }}
        >
          Updated At :{" "}
        </Typography>
        <Typography
          variant="body"
          sx={{
            color: "#f57447",
            fontFamily: "Montserrat",
            marginRight: 2,
            textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
          }}
        >
          {SpecialQualsLastUpdate ? SpecialQualsLastUpdate : "N/A"}
        </Typography>
      </Box>
    </Box>
  );
};

export default Filters;
