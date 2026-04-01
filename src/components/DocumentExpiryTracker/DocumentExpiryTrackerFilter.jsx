import { useEffect, useState, useRef, useCallback } from "react";
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  OutlinedInput,
  InputLabel,
  FormControl,
  ToggleButton,
  ToggleButtonGroup,
  Autocomplete,
  TextField,
  Chip
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { memo } from "react";

const DocumentExpiryTrackerFilter = ({
  data = [],
  statsToggle,
  selectedCrewId,
  selectedDocumentType = [],
  selectedCrewType = [],
  selectedCrewStatus = [],
  selectedBase = [],
  selectedRank = [],
  selectedFleet = [],
  onDocumentTypeChange,
  onBaseChange,
  onCrewStatusChange,
  onCrewTypeChange,
  handleToggleChange,
  onRankChange,
  onFleetChange,
  onCrewIdChange,
  onSearchClick,
  onResetFilters,
}) => {
  const [localCrewId, setLocalCrewId] = useState("");
  const [dropdownOptions, setDropdownOptions] = useState({
    crewType: [],
    documentType: [],
    crewStatus: [],
    base: [],
    rank: [],
    fleet: [],
  });

  // Debounce timer for crew ID input
  const debounceTimerRef = useRef(null);

  // useEffect(() => {
  //   const extractOptions = () => {
  //     const documentType = new Set();
  //     const crewType = new Set();
  //     const crewStatus = new Set();
  //     const bases = new Set();
  //     const fleets = new Set();
  //     const ranks = new Set();

  //     data.forEach((item) => {
  //       if (item.CrewStatus) crewStatus.add(item.CrewStatus);
  //       if (item.DocType) documentType.add(item.DocType);
  //       if (item.RankCode) ranks.add(item.RankCode);
  //       if (item.Base) bases.add(item.Base);
  //       if (item.FleetType) fleets.add(item.FleetType);
  //       if (item.CrewType) crewType.add(item.CrewType);
  //     });

  //     setDropdownOptions({
  //       documentType: Array.from(documentType),
  //       crewStatus: Array.from(crewStatus),
  //       base: Array.from(bases),
  //       rank: Array.from(ranks),
  //       fleet: Array.from(fleets),
  //       crewType: Array.from(crewType),
  //     });
  //   };

  //   if (data.length > 0) extractOptions();
  // }, [data]);

  // Optimized crew ID input handler
  
  useEffect(() => {
    const extractOptions = () => {
      const documentTypeSet = new Set();
      const crewTypeSet = new Set();
      const crewStatusSet = new Set();
      const baseSet = new Set();
      const rankSet = new Set();
      const fleetSet = new Set();

      data.forEach((item) => {
        const { Base, FleetType, RankCode, CrewType, CrewStatus, DocType } =
          item;

        if (Base) baseSet.add(Base);
        if (FleetType) fleetSet.add(FleetType);
        if (RankCode) rankSet.add(RankCode);
        if (CrewType) crewTypeSet.add(CrewType);

        // Filter CrewStatus based on selected CrewType
        const isMatchingCrewType =
          selectedCrewType.length === 0 || selectedCrewType.includes(CrewType);

        if (isMatchingCrewType && CrewStatus) {
          crewStatusSet.add(CrewStatus);
        }

        // Filter DocType based on selected CrewType and selectedCrewStatus
        const isMatchingCrewStatus =
          selectedCrewStatus.length === 0 ||
          selectedCrewStatus.includes(CrewStatus);

        if (isMatchingCrewType && isMatchingCrewStatus && DocType) {
          documentTypeSet.add(DocType);
        }
      });

      setDropdownOptions({
        documentType: Array.from(documentTypeSet).sort(),
        crewType: Array.from(crewTypeSet).sort(),
        crewStatus: Array.from(crewStatusSet).sort(),
        base: Array.from(baseSet).sort(),
        rank: Array.from(rankSet).sort(),
        fleet: Array.from(fleetSet).sort()
      });
    };

    if (data.length > 0) extractOptions();
  }, [data, selectedCrewType, selectedCrewStatus]);

  
  const handleCrewIdInputChange = useCallback((event) => {
    const value = event.target.value.trim();
    
    // Only allow numbers and limit to 8 digits
    if (!/^\d{0,8}$/.test(value)) {
      return;
    }

    // Update local state immediately for responsive UI
    setLocalCrewId(value);

    // Debounce the parent update
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      onCrewIdChange({ target: { value } });
    }, 300);
  }, [onCrewIdChange]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Sync localCrewId with the parent crewId on reset
  useEffect(() => {
    setLocalCrewId(selectedCrewId || "");
  }, [selectedCrewId]);

  const filterStyle = {
    height: "44px",
    minWidth: "180px",
    flexShrink: 0,
    fontFamily: "Montserrat",
    borderRadius: 2,
    backgroundColor: "#fff",
  };

  const autocompleteStyle = {
    width: "185px",
    "& .MuiOutlinedInput-root": {
      height: "45px",
      padding: "0 8px",
      backgroundColor: "#fff",
      borderRadius: 2,
      "& .MuiAutocomplete-input": {
        padding: "0 !important",
        fontSize: "0.875rem",
        fontFamily: "Montserrat"
      }
    },
    "& .MuiOutlinedInput-root .MuiAutocomplete-endAdornment": {
      right: "8px"
    }
  };

  const filterConfigs = [
    {
      label: "Doc/Qual Type",
      options: dropdownOptions.documentType,
      value: selectedDocumentType,
      onChange: onDocumentTypeChange,
      id: "document-Type"
    },
    {
      label: "Crew Type",
      options: dropdownOptions.crewType,
      value: selectedCrewType,
      onChange: onCrewTypeChange,
      id: "crew-type"
    },
    {
      label: "Crew Status",
      options: dropdownOptions.crewStatus,
      value: selectedCrewStatus,
      onChange: onCrewStatusChange,
      id: "crew-status"
    },
    {
      label: "Base",
      options: dropdownOptions.base,
      value: selectedBase,
      onChange: onBaseChange,
      id: "base-select"
    },
    {
      label: "Fleet Type",
      options: dropdownOptions.fleet,
      value: selectedFleet,
      onChange: onFleetChange,
      id: "fleet-select"
    },
    {
      label: "Rank",
      options: dropdownOptions.rank,
      value: selectedRank,
      onChange: onRankChange,
      id: "rank"
    }
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        margin: "0 auto",
        alignItems: "center",
        gap: 1,
        paddingTop: "8px",
        paddingBottom: "8px"
      }}
    >
      {/* Crew ID Input */}
      <Box sx={{ ...filterStyle, width: "180px" }}>
        <FormControl fullWidth>
          <InputLabel
            htmlFor="crew-id"
            sx={{ fontFamily: "Montserrat", marginTop: "-5px" }}
          >
            Crew ID
          </InputLabel>
          <OutlinedInput
            id="crew-id"
            value={localCrewId}
            onChange={handleCrewIdInputChange}
            endAdornment={
              <InputAdornment position="end">
                <IconButton 
                  onClick={() => onSearchClick()}
                  disabled={!localCrewId}
                >
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            }
            label="Crew ID"
            inputProps={{
              maxLength: 8,
              inputMode: "numeric",
              pattern: "[0-9]*"
            }}
            sx={{
              borderRadius: 2,
              backgroundColor: "#fff",
              padding: "3px 8px",
              fontSize: "0.875rem",
              fontFamily: "Montserrat",
              "& .MuiOutlinedInput-input": {
                padding: "9px 0"
              },
              "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button": {
                display: "none"
              },
              "& input[type=number]": {
                MozAppearance: "textfield"
              }
            }}
          />
        </FormControl>
      </Box>

      {/* Filters - Autocomplete */}
      {filterConfigs.map(({ label, options, value, onChange, id }) => (
        <Box key={id}>
          <Autocomplete
            multiple
            id={id}
            options={options}
            value={value}
            onChange={(_, newValue) => onChange(newValue)}
            renderInput={(params) => (
              <TextField
                {...params}
                label={label}
                sx={{ fontFamily: "Montserrat" }}
              />
            )}
            renderTags={(tagValue, getTagProps) =>
              tagValue.map((option, index) => (
                <Chip
                  key={option}
                  label={option}
                  size="small"
                  {...getTagProps({ index })}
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
            sx={autocompleteStyle}
            size="small"
            disableCloseOnSelect
            limitTags={1}
          />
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
          display: "flex"
        }}
      >
        <ToggleButton
          value="operational"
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
                backgroundColor: "#0097a7"
              }
            }
          }}
        >
          {/* Operational Stats */}
          Roster Expiry Stats
        </ToggleButton>
        <ToggleButton
          value="overall"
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
                backgroundColor: "#0097a7"
              }
            }
          }}
        >
          {/* Overall Stats */}
          Expiry Stats
        </ToggleButton>
      </ToggleButtonGroup>

      {/* Reset Button */}
      <Box>
        <Button
          variant="contained"
          onClick={onResetFilters}
          sx={{
            height: "43px",
            backgroundColor: "#ff6322",
            "&:hover": { backgroundColor: "#FF8C00" },
            fontFamily: "Montserrat"
          }}
        >
          Reset
        </Button>
      </Box>
    </Box>
  );
};

export default memo(DocumentExpiryTrackerFilter);
