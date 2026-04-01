import { useState } from "react";
import { Search, ChevronDown, X } from "lucide-react";
import OutlinedInput from "@mui/material/OutlinedInput";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import Chip from "@mui/material/Chip";
import Checkbox from "@mui/material/Checkbox";
import ListItemText from "@mui/material/ListItemText";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { ToggleButton, ToggleButtonGroup } from "@mui/material";

function TrainerUtilizationFilters({
  selectedBase = [],
  selectedFleet = [],
  selectedTrainer = [],
  selectedDate = [],
  onTrainerChange,
  onBaseChange,
  onFleetChange,
  onSearchClick,
  onCrewIdChange,
  onResetFilters,
  onDateChange,
  statsToggle,
  handleToggleChange,
  trainerOptions = [],
  baseOptions = [],
  fleetOptions = [],
  dateOptions = [],
}) {
  const [localCrewId, setLocalCrewId] = useState("");

  const handleCrewIdInputChange = (event) => {
    const value = event.target.value;
    const isNumeric = /^[0-9]*$/.test(value);

    if (value.length <= 8 && isNumeric) {
      setLocalCrewId(value);
      onCrewIdChange(event);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: { xs: "center", sm: "center" },
        margin: "0 auto",
        alignItems: "center",
        gap: 1,
        paddingTop: "8px",
        overflowX: "auto",
      }}
    >
      {/* Crew ID Input */}
      <Box
        sx={{
          minWidth: { xs: "100%", sm: "250px" },
          flexShrink: 0,
          padding: { xs: "0 16px", sm: "0" },
        }}
      >
        <FormControl fullWidth>
          <InputLabel htmlFor="crew-id" sx={{ fontFamily: "Montserrat" }}>
            Crew ID
          </InputLabel>
          <OutlinedInput
            id="crew-id"
            value={localCrewId}
            onChange={handleCrewIdInputChange}
            endAdornment={
              <Search
                cursor="pointer"
                onClick={() => onSearchClick()}
                size={20}
              />
            }
            label="Crew ID"
            sx={{
              borderRadius: 2,
              backgroundColor: "#fff",
              padding: "4px 8px",
              fontSize: "0.875rem",
              fontFamily: "Montserrat",
              "& .MuiOutlinedInput-input": {
                padding: "9px 0",
              },
            }}
          />
        </FormControl>
      </Box>

      {[
        // Filters configuration
        {
          label: "Trainer",
          options: trainerOptions,
          selected: selectedTrainer,
          onChange: onTrainerChange,
          id: "trainer-select",
          multiple: true, // Multi-select
        },
        {
          label: "Base",
          options: baseOptions,
          selected: selectedBase,
          onChange: onBaseChange,
          id: "base-select",
          multiple: true, // Multi-select
        },
        {
          label: "Fleet Type",
          options: fleetOptions,
          selected: selectedFleet,
          onChange: onFleetChange,
          id: "fleet-select",
          multiple: true, // Multi-select
        },
        {
          label: "Month & Year",
          options: dateOptions,
          selected: selectedDate.length > 0 ? selectedDate[0] : "", // Single selection
          onChange: onDateChange,
          id: "date-select",
          multiple: false, // Single select
        },
      ].map(({ label, options, selected, onChange, id, multiple }) => (
        <Box
          key={id}
          sx={{
            minWidth: { xs: "100%", sm: "250px" },
            flexShrink: 0,
            padding: { xs: "0 16px", sm: "0" },
            marginBottom: { xs: "8px", sm: "0" },
          }}
        >
          <FormControl fullWidth>
            <InputLabel id={`${id}-label`} sx={{ fontFamily: "Montserrat" }}>
              {label}
            </InputLabel>
            <Select
              labelId={`${id}-label`}
              id={id}
              sx={{
                borderRadius: 2,
                backgroundColor: "#fff",
                padding: "4px 8px",
                fontSize: "0.875rem",
                fontFamily: "Montserrat",
                "& .MuiSelect-select": {
                  padding: "9px 0",
                },
              }}
              multiple={multiple}
              value={selected}
              onChange={(e) =>
                multiple ? onChange(e.target.value) : onChange([e.target.value])
              }
              IconComponent={ChevronDown}
              input={<OutlinedInput label={label} />}
              renderValue={(selected) =>
                multiple ? (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip
                        key={value}
                        label={value}
                        onDelete={() =>
                          onChange(selected.filter((val) => val !== value))
                        }
                        deleteIcon={
                          <X
                            size={14}
                            onMouseDown={(e) => e.stopPropagation()}
                          />
                        }
                        size="small"
                      />
                    ))}
                  </Box>
                ) : (
                  selected // Render single value
                )
              }
              MenuProps={{
                PaperProps: { style: { maxHeight: 300, width: 220 } },
              }}
            >
              {options.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {multiple && (
                    <Checkbox
                      checked={selected.includes(option.value)}
                      size="small"
                    />
                  )}
                  <ListItemText
                    primary={option.label}
                    primaryTypographyProps={{
                      fontSize: "14px",
                      fontFamily: "Montserrat",
                      fontWeight: "medium",
                    }}
                  />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      ))}

      {/* Toggle Buttons */}
      <ToggleButtonGroup
        value={statsToggle}
        exclusive
        onChange={handleToggleChange}
        sx={{
          height: "45px",
          backgroundColor: "#ffffff",
          borderRadius: "50px",
          border: "1px solid #0097a7",
          overflow: "hidden",
          display: "flex",
        }}
      >
        <ToggleButton
          value="Actual"
          sx={{
            borderRadius: "50px",
            color: "#000",
            fontFamily: "Montserrat",
            fontWeight: "500",
            textTransform: "none",
            fontSize: "0.875rem",
            padding: "8px 24px",
            "&.Mui-selected": {
              backgroundColor: "#00c1d4",
              color: "#fff",
              "&:hover": {
                backgroundColor: "#0097a7",
              },
            },
          }}
        >
          Actual
        </ToggleButton>
        <ToggleButton
          value="Planned"
          sx={{
            borderRadius: "50px",
            color: "#000",
            fontFamily: "Montserrat",
            fontWeight: "500",
            textTransform: "none",
            fontSize: "0.875rem",
            padding: "8px 24px",
            "&.Mui-selected": {
              backgroundColor: "#00c1d4",
              color: "#fff",
              "&:hover": {
                backgroundColor: "#0097a7",
              },
            },
          }}
        >
          Planned
        </ToggleButton>
      </ToggleButtonGroup>

      {/* Filter and Reset Buttons */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          flexDirection: { xs: "column", sm: "row" },
          alignItems: "center",
          marginTop: { xs: "10px", sm: 0 },
          padding: { xs: "0 16px", sm: "0" },
          flexShrink: 0,
        }}
      >
        <Button
          variant="contained"
          size="large"
          sx={{
            backgroundColor: "#c71b27ff",
            "&:hover": { backgroundColor: "#07665eff" },
            width: { xs: "100%", sm: "auto" },
            fontFamily: "Montserrat",
            fontWeight: "medium",
          }}
          onClick={() => {
            onResetFilters();
            setLocalCrewId("");
          }}
        >
          Reset
        </Button>
      </Box>
    </Box>
  );
}

export default TrainerUtilizationFilters;
