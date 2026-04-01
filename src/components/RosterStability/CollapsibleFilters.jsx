import { useState, useEffect } from "react";
import { FilterBarSkeleton, useFilters } from "../../Context/FilterContext";
import { ChevronUp, ChevronDown, X, Filter, RefreshCw } from "lucide-react";
import {
  Box,
  Typography,
  Button,
  Chip,
  Drawer,
  TextField,
  Stack,
  Grid,
  Autocomplete,
  Collapse,
  IconButton,
  Divider,
  Fade,
  alpha,
} from "@mui/material";
import { styled } from "@mui/material/styles";

// --- AIX Color Palette ---
const COLORS = {
  primary: "#F97015", // AIX Red
  secondary: "#FF671F", // AIX Orange
  accent: "#06038D", // AIX Blue
  background: "#F5F7FA", // Light Gray Background
  surface: "#FFFFFF", // White
  border: "#D1D5DB", // Light Gray Border
  textLight: "#6B7280", // Gray Text
  textDark: "#1F2937", // Dark Text
  textGray: "#6B7280", // Medium Gray
  success: "#10B981", // Green
  error: "#DC2626", // Error Red
};

// --- Unified Input Height Configuration ---
const INPUT_HEIGHT = 38; // Enforcing a specific height for all inputs

// --- Styled Components ---
const StyledContainer = styled(Box)(({ theme }) => ({
  position: "sticky",
  top: 0,
  zIndex: 1100,
  backgroundColor: COLORS.background,
  borderBottom: `1px solid ${COLORS.border}`,
  transition: "all 0.3s ease",
  marginBottom: theme.spacing(2),
  borderRadius: "8px",
  "&.scrolled": {
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
    transform: "translateY(-2px)",
  },
}));

const StyledHeader = styled(Box)(({ theme }) => ({
  backgroundColor: COLORS.surface,
  fontFamily: "Montserrat",
  padding: theme.spacing(1.5, 2),
  borderRadius: "8px 8px 0 0",
  borderBottom: `1px solid ${COLORS.border}`,
  display: "none",
  [theme.breakpoints.up("md")]: {
    display: "block",
  },
}));

const StyledFilterChip = styled(Chip)(({ theme }) => ({
  backgroundColor: alpha(COLORS.accent, 0.08),
  color: COLORS.accent,
  border: `1px solid ${alpha(COLORS.accent, 0.2)}`,
  fontSize: "0.75rem",
  fontFamily: "Montserrat",
  fontWeight: 500,
  height: 28,
  "&:hover": {
    backgroundColor: alpha(COLORS.accent, 0.12),
    borderColor: alpha(COLORS.accent, 0.3),
  },
  "& .MuiChip-label": {
    padding: theme.spacing(0, 1),
  },
  "& .MuiChip-deleteIcon": {
    color: COLORS.accent,
    fontSize: "0.875rem",
    fontFamily: "Montserrat",
    margin: "0 2px 0 4px",
    "&:hover": {
      color: COLORS.primary,
    },
  },
}));

const StyledButton = styled(Button)(({ theme }) => ({
  borderRadius: "6px",
  textTransform: "none",
  fontWeight: 500,
  fontSize: "0.75rem",
  fontFamily: "Montserrat",
  padding: theme.spacing(0.5, 1),
  transition: "all 0.2s ease",
}));

const PrimaryButton = styled(StyledButton)(() => ({
  backgroundColor: COLORS.primary,
  fontFamily: "Montserrat",
  color: "#fff",
  "&:hover": {
    backgroundColor: alpha(COLORS.primary, 0.9),
  },
}));

const SecondaryButton = styled(StyledButton)(() => ({
  backgroundColor: COLORS.surface,
  color: COLORS.primary,
  fontFamily: "Montserrat",
  border: `1px solid ${COLORS.border}`,
  "&:hover": {
    backgroundColor: alpha(COLORS.primary, 0.04),
    borderColor: COLORS.primary,
  },
}));

const StyledTextField = styled(TextField)(() => ({
  backgroundColor: COLORS.surface,
  borderRadius: "6px",
  fontFamily: "Montserrat",
  "& .MuiOutlinedInput-root": {
    height: INPUT_HEIGHT, // Fixed height for the input root
    borderRadius: "6px",
    fontSize: "0.875rem",
    fontFamily: "Montserrat",
    alignItems: "center", // Vertically center text (important for icons)
    "& fieldset": {
      borderColor: COLORS.border,
    },
    "&:hover fieldset": {
      borderColor: COLORS.accent,
    },
    "&.Mui-focused fieldset": {
      borderColor: COLORS.accent,
      borderWidth: "1px",
    },
    "& input": {
      padding: "8.5px 14px",
      fontFamily: "Montserrat", // Consistent internal padding
    },
    "& input[type='date']": {
      fontFamily: "Montserrat", // Specific padding for date inputs to avoid text clipping
      padding: "8.5px 14px",
    },
  },
}));

const StyledFilterGrid = styled(Grid)(({ theme }) => ({
  backgroundColor: COLORS.background,
  padding: theme.spacing(2),
  borderRadius: "0 0 8px 8px",
}));

const StyledMobileHeader = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: theme.spacing(0.8, 1.5),
  backgroundColor: COLORS.surface,
  borderBottom: `1px solid ${COLORS.border}`,
  borderRadius: "8px",
  [theme.breakpoints.up("md")]: {
    display: "none",
  },
}));

const ActiveFilterCount = styled(Box)(({ theme }) => ({
  backgroundColor: COLORS.accent,
  color: COLORS.surface,
  borderRadius: "50%",
  width: 20,
  height: 20,
  fontSize: "0.75rem",
  fontFamily: "Montserrat",
  fontWeight: 600,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginLeft: theme.spacing(0.75),
}));

const FilterIconWrapper = styled(Box)(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: 24,
  height: 24,
  borderRadius: "4px",
  backgroundColor: alpha(COLORS.accent, 0.1),
  marginRight: theme.spacing(1),
}));

// --- Main Component ---
const CollapsibleFilters = () => {
  const {
    filters,
    appliedFilters,
    applyFilters,
    isDirty,
    handleFilterChange,
    clearAllFilters,
    clearSingleFilter,
    activeFiltersCount,
    FILTER_GROUPS,
    filterOptionsLoading,
  } = useFilters();

  const [expanded, setExpanded] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // --- Effects ---
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (filterOptionsLoading) return <FilterBarSkeleton />;

  // Handlers are now from context

  // --- Render Filter Field ---
  const renderFilterField = (filter, isMobile = false) => {
    // Check if filter has options (API data loaded)
    if (!filter || !filter.options || filter.options.length === 0) {
      return null; // Don't render if no options available
    }

    const isMulti = filter.key !== "monthYear";
    const currentOption = isMulti
      ? filter.options.filter((opt) => (filters[filter.key] || []).includes(opt.value))
      : filter.options.find((opt) => opt.value === filters[filter.key]) || filter.options[0];

    return (
      <Box
        key={filter.key}
        sx={{ mb: isMobile ? 2 : 0, display: "flex", flexDirection: "column" }}
      >
        <Stack direction="row" alignItems="center" gap={0.5} mb={0.75}>
          <FilterIconWrapper>
            <filter.icon size={14} color={COLORS.accent} />
          </FilterIconWrapper>
          <Typography
            variant="caption"
            sx={{
              color: COLORS.textGray,
              fontWeight: 500,
              fontFamily: "Montserrat",
              fontSize: "0.8125rem",
            }}
          >
            {filter.label}
          </Typography>
        </Stack>
        <Autocomplete
          multiple={isMulti}
          disableCloseOnSelect={isMulti}
          disableClearable={!isMulti}
          limitTags={1}
          size="small"
          options={filter.options}
          getOptionLabel={(option) => option.label || ""}
          isOptionEqualToValue={(option, value) => option.value === value.value}
          value={currentOption}
          onChange={(_, newValue) => {
            if (isMulti) {
              handleFilterChange(filter.key, newValue.map((v) => v.value));
            } else {
              handleFilterChange(filter.key, newValue ? newValue.value : "");
            }
          }}
          sx={{
            minWidth: { xs: 250, md: 140 },
            height: INPUT_HEIGHT,
            display: "flex",
            alignItems: "center",
            fontFamily: "Montserrat",
            "& .MuiAutocomplete-inputRoot": {
              height: INPUT_HEIGHT,
              paddingTop: 0,
              paddingBottom: 0,
              fontSize: "0.875rem",
              fontFamily: "Montserrat",
            },
          }}
          renderInput={(params) => (
            <StyledTextField
              {...params}
              InputProps={{
                ...params.InputProps,
                sx: {
                  height: INPUT_HEIGHT,
                  fontSize: "0.875rem",
                  fontFamily: "Montserrat",
                },
              }}
            />
          )}
          PaperComponent={({ children }) => (
            <Box
              sx={{
                marginTop: 0.5,
                borderRadius: "6px",
                border: `1px solid ${COLORS.border}`,
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                fontFamily: "Montserrat",
                backgroundColor: COLORS.surface,
              }}
            >
              {children}
            </Box>
          )}
        />
      </Box>
    );
  };

  return (
    <>
      {/* --- Sticky Container --- */}
      <StyledContainer className={isScrolled ? "scrolled" : ""}>
        {/* --- Mobile Header --- */}
        <StyledMobileHeader>
          <Box sx={{ flex: 1, overflow: "auto", whiteSpace: "nowrap", mr: 1 }}>
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <Typography
                variant="body2"
                sx={{
                  color: COLORS.textGray,
                  fontSize: "0.8125rem",
                  fontFamily: "Montserrat",
                }}
              >
                Active Filters:
              </Typography>
              {activeFiltersCount === 0 ? (
                <Typography
                  variant="body2"
                  sx={{
                    color: COLORS.textLight,
                    fontSize: "0.8125rem",
                    fontStyle: "italic",
                    fontFamily: "Montserrat",
                  }}
                >
                  No filters applied
                </Typography>
              ) : (
                <>
                  {FILTER_GROUPS.slice(0, 2).map((filter) => {
                    const val = appliedFilters[filter.key];
                    const isActive = Array.isArray(val) ? val.length > 0 : (val && val !== "all" && val !== "");
                    if (!isActive || filter.key === "monthYear") return null;
                    const displayLabel = Array.isArray(val) ? val.join(", ") : val;
                    return (
                      <StyledFilterChip
                        key={filter.key}
                        label={displayLabel}
                        size="small"
                        onDelete={() => clearSingleFilter(filter.key)}
                        deleteIcon={<X size={12} />}
                      />
                    );
                  })}
                  {activeFiltersCount > 2 && (
                    <Chip
                      label={`+${activeFiltersCount - 2}`}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontSize: "0.75rem",
                        fontFamily: "Montserrat",
                        height: 28,
                        borderColor: COLORS.border,
                        color: COLORS.textGray,
                      }}
                    />
                  )}
                </>
              )}
            </Stack>
          </Box>
          <SecondaryButton
            size="small"
            startIcon={<Filter size={14} />}
            onClick={() => setDrawerOpen(true)}
          >
            Filter
            {activeFiltersCount > 0 && (
              <ActiveFilterCount>{activeFiltersCount}</ActiveFilterCount>
            )}
          </SecondaryButton>
        </StyledMobileHeader>

        {/* --- Desktop Header --- */}
        <StyledHeader>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              sx={{ flex: 1 }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  color: COLORS.textDark,
                  fontWeight: 600,
                  fontFamily: "Montserrat",
                  fontSize: "0.875rem",
                  minWidth: 100,
                }}
              >
                Active Filters:
              </Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {activeFiltersCount === 0 ? (
                  <Typography
                    variant="body2"
                    sx={{
                      color: COLORS.textGray,
                      fontSize: "0.875rem",
                      fontStyle: "italic",
                      fontFamily: "Montserrat",
                    }}
                  >
                    No filters applied
                  </Typography>
                ) : (
                  <>
                    {FILTER_GROUPS.map((filter) => {
                      const val = appliedFilters[filter.key];
                      const isActive = Array.isArray(val) ? val.length > 0 : (val && val !== "all" && val !== "");
                      if (!isActive || filter.key === "monthYear") return null;
                      const displayLabel = Array.isArray(val) ? val.join(", ") : val;
                      return (
                        <StyledFilterChip
                          key={filter.key}
                          label={`${filter.label}: ${displayLabel}`}
                          size="small"
                          onDelete={() => clearSingleFilter(filter.key)}
                          deleteIcon={<X size={12} />}
                        />
                      );
                    })}
                  </>
                )}
              </Box>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              {activeFiltersCount > 0 && (
                <Button
                  size="small"
                  variant="text"
                  startIcon={<RefreshCw size={14} />}
                  onClick={clearAllFilters}
                  sx={{
                    color: COLORS.textGray,
                    fontSize: "0.8125rem",
                    fontWeight: 500,
                    fontFamily: "Montserrat",
                    textTransform: "none",
                    "&:hover": {
                      color: COLORS.primary,
                      backgroundColor: alpha(COLORS.primary, 0.04),
                    },
                  }}
                >
                  Clear All
                </Button>
              )}
              {expanded && (
                <PrimaryButton
                  size="small"
                  onClick={applyFilters}
                  disabled={!isDirty}
                  sx={{
                    opacity: isDirty ? 1 : 0.6,
                  }}
                >
                  Apply Filters
                </PrimaryButton>
              )}
              <SecondaryButton
                size="small"
                endIcon={
                  expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                }
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "Collapse" : "Expand"} Filters
              </SecondaryButton>
            </Stack>
          </Stack>
        </StyledHeader>

        {/* --- Desktop Filter Body --- */}
        <Collapse in={expanded} timeout={300}>
          <Fade in={expanded} timeout={300}>
            <StyledFilterGrid container>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 2,
                  width: "100%",
                  "& > *": {
                    flex: { xs: "1 1 100%", sm: "1 1 48%", md: "1 1 auto" }, // Full width mobile, half tablet, auto/flex fit desktop
                    minWidth: { xs: "100%", sm: "auto", md: 120 }, // Reduce min width for single row logic
                    maxWidth: { xs: "100%", sm: "50%", md: "none" },
                  },
                }}
              >
                {/* Main filters */}
                {FILTER_GROUPS.map((filter) => (
                  <Box key={filter.key}>{renderFilterField(filter)}</Box>
                ))}
              </Box>
            </StyledFilterGrid>
          </Fade>
        </Collapse>
      </StyledContainer>

      {/* --- Mobile Drawer --- */}
      <Drawer
        anchor="bottom"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            height: "85vh",
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
            backgroundColor: COLORS.background,
            "& .MuiDrawer-paper": {
              overflow: "visible",
            },
          },
        }}
      >
        <Box sx={{ p: 2.5 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={2.5}
          >
            <Typography
              variant="h6"
              sx={{
                color: COLORS.textDark,
                fontWeight: 600,
                fontSize: "1.125rem",
                fontFamily: "Montserrat",
              }}
            >
              Filters
              {activeFiltersCount > 0 && (
                <Typography
                  component="span"
                  sx={{
                    color: COLORS.accent,
                    ml: 1,
                    fontWeight: 600,
                  }}
                >
                  ({activeFiltersCount})
                </Typography>
              )}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              {activeFiltersCount > 0 && (
                <Button
                  size="small"
                  variant="text"
                  startIcon={<RefreshCw size={14} />}
                  onClick={clearAllFilters}
                  sx={{
                    color: COLORS.textGray,
                    fontSize: "0.8125rem",
                    fontFamily: "Montserrat",
                    fontWeight: 500,
                    textTransform: "none",
                    minWidth: "auto",
                  }}
                >
                  Clear All
                </Button>
              )}
              <IconButton
                size="small"
                onClick={() => setDrawerOpen(false)}
                sx={{
                  color: COLORS.textGray,
                  backgroundColor: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  "&:hover": {
                    backgroundColor: alpha(COLORS.accent, 0.04),
                  },
                }}
              >
                <X size={18} />
              </IconButton>
            </Stack>
          </Stack>

          <Divider sx={{ mb: 3, borderColor: COLORS.border }} />

          <Box
            sx={{
              height: "calc(85vh - 180px)",
              overflow: "auto",
              pr: 1,
              "&::-webkit-scrollbar": {
                width: "6px",
              },
              "&::-webkit-scrollbar-track": {
                background: COLORS.background,
              },
              "&::-webkit-scrollbar-thumb": {
                background: alpha(COLORS.textLight, 0.2),
                borderRadius: "3px",
              },
            }}
          >
            <Stack spacing={2.5}>
              {FILTER_GROUPS.map((filter) => renderFilterField(filter, true))}
            </Stack>
          </Box>

          <Box
            sx={{
              mt: 3,
              pt: 2.5,
              borderTop: `1px solid ${COLORS.border}`,
            }}
          >
            <PrimaryButton fullWidth onClick={() => { applyFilters(); setDrawerOpen(false); }}>
              Apply Filters
            </PrimaryButton>
          </Box>
        </Box>
      </Drawer>
    </>
  );
};

export default CollapsibleFilters;
