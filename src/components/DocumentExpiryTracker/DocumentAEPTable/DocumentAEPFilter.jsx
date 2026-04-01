import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  OutlinedInput,
  TextField
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import Autocomplete from "@mui/material/Autocomplete";
// import { useNavigate } from "react-router-dom";

const DocumentAEPFilter = ({ data = [], setAepFilterData }) => {
  // const navigate = useNavigate();
  const [localCrewId, setLocalCrewId] = useState("");
  const [filters, setFilters] = useState({
    crewId: "",
    documentType: [],
    docStatus: [],
    crewStatus: [],
    base: [],
    fleet: [],
    rank: [],
    crewType: []
  });

  const [dropdownOptions, setDropdownOptions] = useState({
    docStatus: [],
    crewStatus: [],
    base: [],
    rank: [],
    fleet: [],
    crewType: []
  });

  useEffect(() => {
    const extractOptions = () => {
      const docStatus = new Set();
      const crewStatus = new Set();
      const bases = new Set();
      const ranks = new Set();
      const fleets = new Set();
      const crewTypes = new Set();

      data.forEach((item) => {
        if (item.DocStatus) docStatus.add(item.DocStatus);
        if (item.CrewStatus) crewStatus.add(item.CrewStatus);
        if (item.Base) bases.add(item.Base);
        if (item.FleetType) fleets.add(item.FleetType);
        if (item.RankCode) ranks.add(item.RankCode);
        if (item.CrewType) crewTypes.add(item.CrewType);
      });

      setDropdownOptions({
        docStatus: Array.from(docStatus),
        crewStatus: Array.from(crewStatus),
        base: Array.from(bases),
        rank: Array.from(ranks),
        fleet: Array.from(fleets),
        crewType: Array.from(crewTypes)
      });
    };

    if (data.length > 0) extractOptions();
  }, [data]);

  useEffect(() => {
    const applyFilters = () => {
      const filtered = data.filter((item) => {
        return (
          (!filters.crewId.length ||
            item.ID?.toString().includes(filters.crewId)) &&
          (!filters.crewType.length ||
            filters.crewType.includes(item.CrewType)) &&
          (!filters.crewStatus.length ||
            filters.crewStatus.includes(item.CrewStatus)) &&
          (!filters.base.length || filters.base.includes(item.Base)) &&
          (!filters.rank.length || filters.rank.includes(item.RankCode)) &&
          (!filters.fleet.length || filters.fleet.includes(item.FleetType))
        );
      });

      setAepFilterData(filtered);
    };

    applyFilters();
  }, [filters, data, setAepFilterData]);

  const handleCrewIdChange = (event) => {
    const value = event.target.value;
    if (/^\d*$/.test(value) && value.length <= 8) {
      setLocalCrewId(value);
    }
  };

  const handleFilterChange = (key, newValue) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      [key]: newValue
    }));
  };

  const applyFilters = () => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      crewId: localCrewId
    }));
  };

  const resetFilters = () => {
    setFilters({
      crewId: "",
      documentType: [],
      docStatus: [],
      crewType: [],
      crewStatus: [],
      base: [],
      fleet: [],
      rank: [],
    });
    setLocalCrewId("");
  };

  // const navigateToAepForm = () => {
  //   navigate("#")
  // }

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        margin: "0 auto",
        alignItems: "center",
        gap: 1,
        paddingTop: "18px",
      }}
    >
      {/* Crew ID Input */}
      <Box sx={{ width: "200px" }}>
        <FormControl fullWidth>
          <InputLabel
            htmlFor="crew-id"
            sx={{ fontFamily: "Montserrat", marginTop: "-2px" }}
          >
            Crew ID
          </InputLabel>
          <OutlinedInput
            id="crew-id"
            value={localCrewId}
            onChange={handleCrewIdChange}
            endAdornment={
              <InputAdornment position="end">
                <IconButton onClick={applyFilters}>
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            }
            label="Crew ID"
            sx={{
              borderRadius: 2,
              backgroundColor: "#fff",
              padding: "3px 8px",
              fontSize: "0.875rem",
              fontFamily: "Montserrat",
              "& .MuiOutlinedInput-input": {
                padding: "12px 0"
              }
            }}
          />
        </FormControl>
      </Box>

      {/* Multi-Select Dropdown Filters */}
      {[
        { label: "Rank", options: dropdownOptions.rank, key: "rank" },
        {
          label: "Crew Status",
          options: dropdownOptions.crewStatus,
          key: "crewStatus"
        },
        { label: "Base", options: dropdownOptions.base, key: "base" },
        { label: "Fleet", options: dropdownOptions.fleet, key: "fleet" },
        {
          label: "Crew Type",
          options: dropdownOptions.crewType,
          key: "crewType"
        },
      ].map(({ label, options, key }) => (
        <Box key={key} sx={{ minWidth: "185px" }}>
          <Autocomplete
            multiple
            id={key}
            options={options}
            value={filters[key]}
            onChange={(event, newValue) => handleFilterChange(key, newValue)}
            disableCloseOnSelect
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  key={option}
                  label={option}
                  {...getTagProps({ index })}
                  size="small"
                  onDelete={() =>
                    handleFilterChange(
                      key,
                      filters[key].filter((val) => val !== option)
                    )
                  }
                />
              ))
            }
            renderInput={(params) => (
              <TextField {...params} label={label} variant="outlined" />
            )}
            sx={{
              backgroundColor: "#fff",
              borderRadius: 2,
              "& .MuiOutlinedInput-root": {
                padding: "6px"
              }
            }}
          />
        </Box>
      ))}

      {/* Reset Button */}
      <Box>
        <Button
          variant="contained"
          onClick={resetFilters}
          sx={{
            height: "48px",
            backgroundColor: "#ff6322",
            "&:hover": { backgroundColor: "#FF8C00" },
            fontFamily: "Montserrat"
          }}
        >
          Reset
        </Button>
      </Box>

      {/* Generate New AEP Form button */}
      {/* <Box>
        <Button
          variant="contained"
          onClick={navigateToAepForm}
          sx={{
            height: "48px",
            backgroundColor: "#ff6322",
            "&:hover": { backgroundColor: "#FF8C00" },
            fontFamily: "Montserrat"
          }}
        >
          Generate New AEP Form
        </Button>
      </Box> */}
    </Box>
  );
};

export default DocumentAEPFilter;
