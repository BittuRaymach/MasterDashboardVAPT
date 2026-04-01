import {
  Grid,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  Chip,
  TextField,
  Box,
  Checkbox,
  ListItemText,
  Button,
  OutlinedInput,
  InputAdornment,
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import SearchIcon from "@mui/icons-material/Search";
import { useState, useEffect } from "react";

const defaultFilterOptions = {
  CrewType: ["FD", "CC"],
  Rank: ["CP", "FO", "SCC", "CC", "TRCC"],
  Base: [
    "BDQ",
    "BLR",
    "BOM",
    "CCJ",
    "CCU",
    "CNN",
    "DEL",
    "HYD",
    "IDR",
    "IXC",
    "IXE",
    "JAI",
    "LKO",
    "MAA",
    "TRV",
    "TRZ",
  ],
  Designation: [
    "Management",
    "Trainer",
    "Line Crew",
    "Expat Line Crew",
    "UT",
    "Expat UT",
  ],
  FleetType: ["320", "737", "Cross"],
};

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
      borderRadius: 8,
      boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
    },
  },
  anchorOrigin: {
    vertical: "bottom",
    horizontal: "left",
  },
  transformOrigin: {
    vertical: "top",
    horizontal: "left",
  },
};

const FilterSection = ({
  filters = {},
  onFilterChange,
  onApplyFilters,
  filterOptions = defaultFilterOptions,
}) => {
  const [searchTerms, setSearchTerms] = useState({});
  const [filteredOptions, setFilteredOptions] = useState({});

  useEffect(() => {
    const initialFilteredOptions = {};
    Object.keys(filterOptions).forEach((field) => {
      initialFilteredOptions[field] = filterOptions[field];
    });
    setFilteredOptions(initialFilteredOptions);
  }, [filterOptions]);

  const handleSearch = (field, searchValue) => {
    setSearchTerms((prev) => ({
      ...prev,
      [field]: searchValue,
    }));
    const filtered = filterOptions[field].filter((option) =>
      option.toString().toLowerCase().includes(searchValue.toLowerCase())
    );
    setFilteredOptions((prev) => ({
      ...prev,
      [field]: filtered,
    }));
  };

  const handleSelectOpen = (field) => {
    handleSearch(field, searchTerms[field] || "");
  };

  const handleSelectClose = (field) => {
    handleSearch(field, "");
  };

  const handleFilterChange = (field, value) => {
    onFilterChange(field, value);
  };

  const handleDelete = (field, valueToDelete) => {
    const currentValues = filters[field] || [];
    const newValues = currentValues.filter((value) => value !== valueToDelete);
    handleFilterChange(field, newValues);
  };

  const handleOptionClick = (field, option) => {
    const currentValues = filters[field] || [];
    const newValues = currentValues.includes(option)
      ? currentValues.filter((value) => value !== option)
      : [...currentValues, option];
    handleFilterChange(field, newValues);
  };

  const renderFilter = (field, label, type = "select") => {
    if (type === "date") {
      const currentYear = new Date().getFullYear();
      return (
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            fullWidth
            size="small"
            type="month"
            label={label}
            value={filters[field] || ""}
            onChange={(e) => {
              const value = e.target.value;
              const formattedValue = value.slice(0, 7);
              handleFilterChange(field, formattedValue);
            }}
            required={field === "MonthYear"}
            InputLabelProps={{ shrink: true }}
            inputProps={{
              min: "2000-01",
              max: `${currentYear + 1}-12`,
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                fontFamily: "Montserrat, sans-serif",
                borderRadius: 1,
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#0288d1",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#0288d1",
                },
              },
              "& .MuiInputLabel-root": {
                fontFamily: "Montserrat, sans-serif",
                color: "text.secondary",
                "&.Mui-focused": {
                  color: "#0288d1",
                },
              },
            }}
          />
        </Grid>
      );
    }

    return (
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <FormControl fullWidth size="small">
          <InputLabel
            id={`${field}-label`}
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "text.secondary",
              "&.Mui-focused": {
                color: "#0288d1",
              },
            }}
          >
            {label}
          </InputLabel>
          <Select
            labelId={`${field}-label`}
            multiple
            value={filters[field] || []}
            onChange={(e) => handleFilterChange(field, e.target.value)}
            onOpen={() => handleSelectOpen(field)}
            onClose={() => handleSelectClose(field)}
            input={<OutlinedInput label={label} />}
            renderValue={(selected) => (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                {selected.map((value) => (
                  <Chip
                    key={value}
                    label={value}
                    size="small"
                    onDelete={() => handleDelete(field, value)}
                    onMouseDown={(e) => e.stopPropagation()}
                    sx={{
                      bgcolor: "#0288d1",
                      color: "white",
                      fontFamily: "Montserrat, sans-serif",
                      borderRadius: "12px",
                      "& .MuiChip-deleteIcon": {
                        color: "white",
                        "&:hover": { color: "#ff4444" },
                      },
                    }}
                  />
                ))}
              </Box>
            )}
            MenuProps={MenuProps}
            sx={{
              "& .MuiOutlinedInput-root": {
                fontFamily: "Montserrat, sans-serif",
                borderRadius: 1,
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#0288d1",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#0288d1",
                },
              },
            }}
          >
            <Box
              sx={{
                p: 1,
                position: "sticky",
                top: 0,
                bgcolor: "background.paper",
                zIndex: 1,
                borderBottom: "1px solid #e0e0e0",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <TextField
                size="small"
                placeholder={`Search ${label}...`}
                fullWidth
                value={searchTerms[field] || ""}
                onChange={(e) => handleSearch(field, e.target.value)}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Escape") {
                    handleSelectClose(field);
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: "#0288d1" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    bgcolor: "white",
                    borderRadius: 1,
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#0288d1",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#0288d1",
                    },
                  },
                }}
              />
            </Box>
            {(filteredOptions[field] || []).map((option) => (
              <MenuItem
                key={option}
                value={option}
                sx={{
                  py: 0.5,
                  px: 1,
                  borderBottom: "1px solid #e0e0e0",
                  "&:hover": {
                    bgcolor: "#e3f2fd",
                  },
                }}
                onClick={() => handleOptionClick(field, option)}
              >
                <Checkbox
                  checked={(filters[field] || []).includes(option)}
                  sx={{
                    color: "#0288d1",
                    "&.Mui-checked": {
                      color: "#0288d1",
                    },
                  }}
                />
                <ListItemText
                  primary={option}
                  primaryTypographyProps={{
                    sx: {
                      fontFamily: "Montserrat, sans-serif",
                      fontSize: "0.9rem",
                      ml: 1,
                    },
                  }}
                />
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
    );
  };

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        bgcolor: "white",
        borderRadius: 1,
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      }}
    >
      <Grid container spacing={2}>
        {renderFilter("MonthYear", "Month Year", "date")}
        {renderFilter("CrewType", "Crew Type")}
        {renderFilter("Rank", "Rank")}
        {renderFilter("Base", "Base")}
        {renderFilter("Designation", "Designation")}
        {renderFilter("FleetType", "Fleet Type")}
      </Grid>
      <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
        <Button
          variant="contained"
          startIcon={<FilterAltIcon />}
          onClick={onApplyFilters}
          sx={{
            bgcolor: "#0288d1",
            "&:hover": { bgcolor: "#0277bd" },
            fontFamily: "Montserrat, sans-serif",
            px: 3,
            py: 1,
            borderRadius: 1,
          }}
        >
          Apply Filters
        </Button>
      </Box>
    </Box>
  );
};

export default FilterSection;
