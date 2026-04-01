import styled from "@emotion/styled";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Autocomplete,
  TextField,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  Button,
} from "@mui/material";
import { BarChart3, RotateCcw } from "lucide-react";
// Enhanced Styled components for the toggle button
const StyledToggleButtonGroup = styled(ToggleButtonGroup)(() => ({
  backgroundColor: "#ffffff",
  borderRadius: "50px",
  padding: "6px",
  boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
  border: "1px solid #e2e8f0",
  position: "relative",
  overflow: "hidden",
  "& .MuiToggleButtonGroup-grouped": {
    margin: 0,
    borderRadius: "44px !important",
    border: "none",
    padding: "12px 24px",
    fontWeight: "600",
    fontSize: "14px",
    textTransform: "none",
    position: "relative",
    zIndex: 2,
    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
    "&:hover": {
      backgroundColor: "transparent",
      transform: "scale(1.02)",
    },
    "&.Mui-selected": {
      backgroundColor: "transparent",
      color: "#ffffff",
      fontWeight: "700",
      "&:hover": {
        backgroundColor: "transparent",
      },
    },
  },
  "&::before": {
    content: '""',
    position: "absolute",
    top: "6px",
    left: "6px",
    width: "calc(50% - 6px)",
    height: "calc(100% - 12px)",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    borderRadius: "44px",
    transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
    zIndex: 1,
    boxShadow: "0 4px 16px rgba(102, 126, 234, 0.4)",
  },
}));
// Styled Reset Button
const ResetButton = styled(Button)(() => ({
  borderRadius: "12px",
  textTransform: "none",
  fontWeight: "600",
  padding: "8px 16px",
  border: "2px solid #ef4444",
  color: "#ef4444",
  backgroundColor: "transparent",
  transition: "all 0.3s ease",
  fontFamily: "Montserrat",
  "&:hover": {
    backgroundColor: "#ef4444",
    color: "#ffffff",
    transform: "translateY(-2px)",
    boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)",
  },
}));
// Custom renderTags function to limit visible chips and show overflow count
const renderTags = (tagValue, getTagProps) => {
  const limit = 3; // Maximum number of visible chips
  const overflow = tagValue.length - limit;
  return [
    // Render up to 3 chips
    ...tagValue.slice(0, limit).map((option, index) => (
      <Chip
        {...getTagProps({ index })}
        key={index}
        label={option}
        size="small"
        sx={{
          backgroundColor: "#ef4444",
          color: "white",
          fontWeight: "bold",
          height: "24px",
          fontSize: "0.75rem",
          "& .MuiChip-deleteIcon": {
            color: "rgba(255, 255, 255, 0.7)",
            fontSize: "16px",
          },
        }}
      />
    )),
    // Show overflow count if there are more than 3 items
    ...(overflow > 0
      ? [
          <Chip
            key="overflow"
            label={`+${overflow}`}
            size="small"
            sx={{
              backgroundColor: "#ef4444",
              color: "white",
              fontWeight: "bold",
              height: "24px",
              fontSize: "0.75rem",
            }}
          />
        ]
      : []),
  ];
};
// ********** FilterCard Component **********
const FilterCard = ({
  viewMode,
  handleViewModeChange,
  filters,
  handleFilterChange,
  handleResetFilters,
  filterOptions,
  loadDate,
}) => {
  const formatDate = (dateStr) => {
    const [yyyy, mm, dd] = dateStr.split('-');
    return `${dd}-${mm}-${yyyy}`;
  };
  return (
  <Card sx={{ mb: 3, boxShadow: 4, borderRadius: 3 }}>
    <CardContent sx={{ p: 3 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 3,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <BarChart3 size={24} style={{ marginRight: 12, color: "#3b82f6" }} />
          <Chip
            label={viewMode.charAt(0).toUpperCase() + viewMode.slice(1)}
            size="small"
            sx={{
              ml: 2,
              backgroundColor: "#e0e7ff",
              color: "#3730a3",
              fontWeight: "600",
            }}
          />
        </Box>
        {/* Enhanced Toggle Button for View Mode */}
        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
          <StyledToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={handleViewModeChange}
            aria-label="view mode"
            sx={{
              "&::before": {
                transform:
                  viewMode === "utilization"
                    ? "translateX(100%)"
                    : "translateX(0%)",
              },
            }}
          >
            <ToggleButton value="availability" aria-label="availability view">
              <Typography
                variant="button"
                fontFamily="Montserrat"
                fontWeight="bold"
              >
                Availability
              </Typography>
            </ToggleButton>
            <ToggleButton value="utilization" aria-label="utilization view">
              <Typography
                variant="button"
                fontFamily="Montserrat"
                fontWeight="bold"
              >
                Utilization
              </Typography>
            </ToggleButton>
          </StyledToggleButtonGroup>
        </Box>
        <ResetButton
          startIcon={<RotateCcw size={16} />}
          onClick={handleResetFilters}
        >
          Reset Filters
        </ResetButton>
      </Box>
      {/* Filters */}
      <Grid container spacing={2}>
        {viewMode === "utilization" ? (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Autocomplete
                multiple
                options={filterOptions.utilization.dutyStation}
                value={filters.dutyStation}
                onChange={handleFilterChange("dutyStation")}
                renderTags={(tagValue, getTagProps) =>
                  renderTags(tagValue, getTagProps, "dutyStation")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Duty Station"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "&:hover fieldset": {
                          borderColor: "#3b82f6",
                        },
                        paddingTop: "8px",
                        paddingBottom: "8px",
                        minHeight: "auto",
                      },
                      "& .MuiInputLabel-root": {
                        fontFamily: "Montserrat",
                      },
                      "& .MuiAutocomplete-tag": {
                        height: "24px",
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Autocomplete
                multiple
                options={filterOptions.utilization.rank}
                value={filters.crewRank}
                onChange={handleFilterChange("crewRank")}
                renderTags={(tagValue, getTagProps) =>
                  renderTags(tagValue, getTagProps, "rank")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Rank"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "&:hover fieldset": {
                          borderColor: "#3b82f6",
                        },
                        paddingTop: "8px",
                        paddingBottom: "8px",
                        minHeight: "auto",
                      },
                      "& .MuiInputLabel-root": {
                        fontFamily: "Montserrat",
                      },
                      "& .MuiAutocomplete-tag": {
                        height: "24px",
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Autocomplete
                multiple
                options={filterOptions.utilization.fleet}
                value={filters.crewFleet}
                onChange={handleFilterChange("crewFleet")}
                renderTags={(tagValue, getTagProps) =>
                  renderTags(tagValue, getTagProps, "fleet")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Fleet"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "&:hover fieldset": {
                          borderColor: "#3b82f6",
                        },
                        paddingTop: "8px",
                        paddingBottom: "8px",
                        minHeight: "auto",
                      },
                      "& .MuiInputLabel-root": {
                        fontFamily: "Montserrat",
                      },
                      "& .MuiAutocomplete-tag": {
                        height: "24px",
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Autocomplete
                multiple
                options={filterOptions.utilization.crewStatus}
                value={filters.crewStatus}
                onChange={handleFilterChange("crewStatus")}
                renderTags={(tagValue, getTagProps) =>
                  renderTags(tagValue, getTagProps, "crewStatus")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Crew Status"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "&:hover fieldset": {
                          borderColor: "#3b82f6",
                        },
                        paddingTop: "8px",
                        paddingBottom: "8px",
                        minHeight: "auto",
                      },
                      "& .MuiInputLabel-root": {
                        fontFamily: "Montserrat",
                      },
                      "& .MuiAutocomplete-tag": {
                        height: "24px",
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Autocomplete
                multiple
                options={filterOptions.utilization.monthYear}
                value={filters.monthYear}
                onChange={handleFilterChange("monthYear")}
                renderTags={(tagValue, getTagProps) =>
                  renderTags(tagValue, getTagProps, "monthYear")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Month Year"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "&:hover fieldset": {
                          borderColor: "#3b82f6",
                        },
                        paddingTop: "8px",
                        paddingBottom: "8px",
                        minHeight: "auto",
                      },
                      "& .MuiInputLabel-root": {
                        fontFamily: "Montserrat",
                      },
                      "& .MuiAutocomplete-tag": {
                        height: "24px",
                      },
                    }}
                  />
                )}
              />
            </Grid>
          </>
        ) : (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Autocomplete
                multiple
                options={filterOptions.availability.flightNumber}
                value={filters.flightNumber}
                onChange={handleFilterChange("flightNumber")}
                renderTags={(tagValue, getTagProps) =>
                  renderTags(tagValue, getTagProps, "flightNumber")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Flight Number"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "&:hover fieldset": {
                          borderColor: "#3b82f6",
                        },
                        paddingTop: "8px",
                        paddingBottom: "8px",
                        minHeight: "auto",
                      },
                      "& .MuiInputLabel-root": {
                        fontFamily: "Montserrat",
                      },
                      "& .MuiAutocomplete-tag": {
                        height: "24px",
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Autocomplete
                multiple
                options={filterOptions.availability.station}
                value={filters.station}
                onChange={handleFilterChange("station")}
                renderTags={(tagValue, getTagProps) =>
                  renderTags(tagValue, getTagProps, "station")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Station"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "&:hover fieldset": {
                          borderColor: "#3b82f6",
                        },
                        paddingTop: "8px",
                        paddingBottom: "8px",
                        minHeight: "auto",
                      },
                      "& .MuiInputLabel-root": {
                        fontFamily: "Montserrat",
                      },
                      "& .MuiAutocomplete-tag": {
                        height: "24px",
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Autocomplete
                multiple
                options={filterOptions.availability.fleet}
                value={filters.fleet}
                onChange={handleFilterChange("fleet")}
                renderTags={(tagValue, getTagProps) =>
                  renderTags(tagValue, getTagProps, "fleet")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Fleet"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "&:hover fieldset": {
                          borderColor: "#3b82f6",
                        },
                        paddingTop: "8px",
                        paddingBottom: "8px",
                        minHeight: "auto",
                      },
                      "& .MuiInputLabel-root": {
                        fontFamily: "Montserrat",
                      },
                      "& .MuiAutocomplete-tag": {
                        height: "24px",
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Autocomplete
                multiple
                options={filterOptions.availability.vacancyType}
                value={filters.vacancyType}
                onChange={handleFilterChange("vacancyType")}
                renderTags={(tagValue, getTagProps) =>
                  renderTags(tagValue, getTagProps, "vacancyType")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Vacancy Type"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "&:hover fieldset": {
                          borderColor: "#3b82f6",
                        },
                        paddingTop: "8px",
                        paddingBottom: "8px",
                        minHeight: "auto",
                      },
                      "& .MuiInputLabel-root": {
                        fontFamily: "Montserrat",
                      },
                      "& .MuiAutocomplete-tag": {
                        height: "24px",
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Autocomplete
                multiple
                options={filterOptions.availability.date}
                value={filters.date}
                onChange={handleFilterChange("date")}
                getOptionLabel={formatDate}
                renderTags={(tagValue, getTagProps) =>
                  renderTags(tagValue.map(formatDate), getTagProps)
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Date"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "&:hover fieldset": {
                          borderColor: "#3b82f6",
                        },
                        paddingTop: "8px",
                        paddingBottom: "8px",
                        minHeight: "auto",
                      },
                      "& .MuiInputLabel-root": {
                        fontFamily: "Montserrat",
                      },
                      "& .MuiAutocomplete-tag": {
                        height: "24px",
                      },
                    }}
                  />
                )}
              />
            </Grid>
          </>
        )}
      </Grid>
      {/* loadDate Display */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          mt: 2,
        }}
      >
        <Typography
          variant="body2"
          sx={{
            color: "#f57447",
            fontFamily: "Montserrat",
            textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
            mr: 2,
          }}
        >
          Updated At:
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: "#f57447",
            fontFamily: "Montserrat",
            textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
          }}
        >
          {loadDate}
        </Typography>
      </Box>
    </CardContent>
  </Card>
)};
export default FilterCard;