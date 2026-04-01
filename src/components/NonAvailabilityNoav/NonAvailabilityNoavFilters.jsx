import { useEffect, useState, useCallback, useMemo } from "react";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CancelIcon from "@mui/icons-material/Cancel";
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
import TextField from "@mui/material/TextField";
import { Close, Info } from "@mui/icons-material";
import { DialogContent, Drawer, IconButton, Typography } from "@mui/material";
// import { DataGrid } from "@mui/x-data-grid";
import { ExportToExcel } from "../ExportComponent";

function NonAvailabilityNoavFilters({
  data = [],
  activityCodeWiseFilteredData = [],
  selectedCrewStatus = [],
  selectedCrewType = "",
  selectedActivityCode = [],
  selectedDutyGroup = [],
  selectedBase = [],
  selectedRank = [],
  selectedFleet = [],
  onCrewStatusChange,
  onCrewTypeChange,
  onActivityCodeChange,
  onDutyGroupChange,
  onBaseChange,
  onRankChange,
  onFleetChange,
  onResetFilters,
  onFromDateChange,
  onToDateChange,
  onApplyFilters,
  disabled = false, // Add disabled prop for loading state
}) {
  const getCurrentDate = () => {
    return new Date().toISOString().split("T")[0];
  };
  const [fromDate, setFromDate] = useState(getCurrentDate());
  const [toDate, setToDate] = useState(getCurrentDate());
  const currentDate = new Date().toISOString().split("T")[0];

  const [crewTypeOptions, setCrewTypeOptions] = useState([]);
  const [activityCodeOptions, setActivityCodeOptions] = useState([]);
  const [dutyGroupOptions, setDutyGroupOptions] = useState([]);
  const [crewStatusOptions, setCrewStatusOptions] = useState([]);
  const [baseOptions, setBaseOptions] = useState([]);
  const [rankOptions, setRankOptions] = useState([]);
  const [fleetOptions, setFleetOptions] = useState([]);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const togglePopup = () => {
    if (!disabled) {
      setIsPopupOpen((prev) => !prev);
    }
  };

  // Get all unique options for each filter type
  const getAllOptions = useCallback(() => {
    const crewTypes = new Set();
    const crewStatus = new Set();
    const activityCodes = new Set();
    const dutyGroups = new Set();
    const bases = new Set();
    const ranks = new Set();
    const fleets = new Set();

    data.forEach((item) => {
      if (item.CrewStatus_) crewStatus.add(item.CrewStatus_);
      if (item.CrewType) crewTypes.add(item.CrewType);
      if (item.Activity_Code) activityCodes.add(item.Activity_Code);
      if (item.Duty_Group) dutyGroups.add(item.Duty_Group);
      if (item.CrewBase) bases.add(item.CrewBase);
      if (item.CrewRank) ranks.add(item.CrewRank);
      if (item.Fleet_Type) fleets.add(item.Fleet_Type);
    });

    return {
      crewTypes: [...crewTypes].sort(),
      crewStatus: [...crewStatus].sort(),
      activityCodes: [...activityCodes].sort(),
      dutyGroups: [...dutyGroups].sort(),
      bases: [...bases].sort(),
      ranks: [...ranks].sort(),
      fleets: [...fleets].sort(),
    };
  }, [data]);

  // Get filtered options based on current selections
  const getFilteredOptions = useCallback(() => {
    const allOptions = getAllOptions();

    // First filter by CrewType
    const filteredByCrewType = data.filter(
      (item) => !selectedCrewType || item.CrewType === selectedCrewType,
    );

    // Get CrewStatus options based on selected CrewType
    const crewStatus = new Set();
    filteredByCrewType.forEach((item) => {
      if (item.CrewStatus_) crewStatus.add(item.CrewStatus_);
    });

    // Then filter by CrewStatus and get Rank options
    const filteredByDesignation = filteredByCrewType.filter(
      (item) =>
        !selectedCrewStatus.length ||
        selectedCrewStatus.includes(item.CrewStatus_),
    );

    // Get Rank options based on CrewType
    const ranks = new Set();
    filteredByDesignation.forEach((item) => {
      if (item.CrewRank) ranks.add(item.CrewRank);
    });

    // Filter ranks based on crew type
    const filteredRanks = [...ranks].filter((rank) => {
      if (selectedCrewType === "FD") {
        return ["CP", "FO"].includes(rank);
      } else if (selectedCrewType === "CC") {
        return ["CC", "SCC", "TRCC"].includes(rank);
      }
      return true;
    });

    // Filter by Rank to get Activity Code, Duty Group, Base, and Fleet options
    const filteredByRank = filteredByDesignation.filter(
      (item) => !selectedRank.length || selectedRank.includes(item.CrewRank),
    );

    // Get Activity Code, Duty Group, Base, and Fleet options
    const activityCodes = new Set();
    const dutyGroups = new Set();
    const bases = new Set();
    const fleets = new Set();

    filteredByRank.forEach((item) => {
      if (item.Activity_Code) activityCodes.add(item.Activity_Code);
      if (item.Duty_Group) dutyGroups.add(item.Duty_Group);
      if (item.CrewBase) bases.add(item.CrewBase);
      if (item.Fleet_Type) fleets.add(item.Fleet_Type);
    });

    return {
      crewTypes: allOptions.crewTypes,
      crewStatus: [...crewStatus].sort(),
      activityCodes: [...activityCodes].sort(),
      dutyGroups: [...dutyGroups].sort(),
      bases: [...bases].sort(),
      fleets: [...fleets].sort(),
      ranks: filteredRanks.sort(),
    };
  }, [data, selectedCrewType, selectedCrewStatus, selectedRank, getAllOptions]);

  // Update options when data or selections change
  useEffect(() => {
    const options = getFilteredOptions();

    setCrewStatusOptions(options.crewStatus);
    setCrewTypeOptions(options.crewTypes);
    setActivityCodeOptions(options.activityCodes);
    setDutyGroupOptions(options.dutyGroups);
    setBaseOptions(options.bases);
    setRankOptions(options.ranks);
    setFleetOptions(options.fleets);
  }, [
    data,
    selectedCrewStatus,
    selectedCrewType,
    selectedRank,
    getFilteredOptions,
  ]);

  // Handle rank selection - update crew type if needed
  const handleRankChange = (value) => {
    if (value.includes("CP") || value.includes("FO")) {
      onCrewTypeChange?.("FD");
    } else if (
      value.includes("CC") ||
      value.includes("SCC") ||
      value.includes("TRCC")
    ) {
      onCrewTypeChange?.("CC");
    }
    onRankChange?.(value);
  };

  // Handle activity code change to ensure array
  const handleActivityCodeChange = (value) => {
    // Ensure value is an array
    const newValue = Array.isArray(value) ? value : [];
    onActivityCodeChange?.(newValue);
  };

  const handleFromDateChange = (e) => {
    const newFromDate = e.target.value;
    setFromDate(newFromDate);
    onFromDateChange?.(newFromDate);
  };

  const handleToDateChange = (e) => {
    const newToDate = e.target.value;
    setToDate(newToDate);
    onToDateChange?.(newToDate);
  };

  const handleResetFilters = () => {
    setFromDate(getCurrentDate());
    setToDate(getCurrentDate());
    onResetFilters?.();
  };

  const handleApplyFilters = () => {
    onApplyFilters?.();
  };

  // Configuration for the filter selects
  const filterConfigs = [
    {
      label: "Crew Type",
      options: crewTypeOptions,
      selected: selectedCrewType,
      onChange: onCrewTypeChange,
      multiple: false,
    },
    {
      label: "Designation",
      options: crewStatusOptions,
      selected: selectedCrewStatus,
      onChange: onCrewStatusChange,
      multiple: true,
    },
    {
      label: "Activity Code",
      options: activityCodeOptions,
      selected: selectedActivityCode,
      onChange: handleActivityCodeChange,
      multiple: true,
    },
    {
      label: "Duty Group",
      options: dutyGroupOptions,
      selected: selectedDutyGroup,
      onChange: onDutyGroupChange,
      multiple: true,
    },
    {
      label: "Base",
      options: baseOptions,
      selected: selectedBase,
      onChange: onBaseChange,
      multiple: true,
    },
    {
      label: "Rank",
      options: rankOptions,
      selected: selectedRank,
      onChange: handleRankChange,
      multiple: true,
    },
    {
      label: "Fleet Type",
      options: fleetOptions,
      selected: selectedFleet,
      onChange: onFleetChange,
      multiple: true,
    },
  ];

  const rows = activityCodeWiseFilteredData.map((item, index) => ({
    id: index + 1,
    ID: index + 1,
    ActivityTypeCode: item.Activity_Code || "-",
    DutyDescription: item.DutyDesc || "-",
    Controllability: item.Controllability || "-",
  }));

  const columns = [
    {
      field: "ID",
      headerName: "S.NO.",
      flex: 0.4,
      headerClassName: "header-wrap",
    },
    {
      field: "ActivityTypeCode",
      headerName: "Activity Code",
      flex: 0.9,
      headerClassName: "header-wrap",
    },
    {
      field: "DutyDescription",
      headerName: "Duty Description",
      flex: 1.2,
      headerClassName: "header-wrap",
    },
    {
      field: "Controllability",
      headerName: "Controllability",
      flex: 0.8,
      headerClassName: "header-wrap",
    },
  ];

  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedRows = useMemo(() => {
    let sortableItems = [...rows];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [rows, sortConfig]);

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 1,
          padding: "2px",
          margin: "0 auto",
        }}
      >
        {filterConfigs.map(
          ({ label, options, selected, onChange, multiple }, index) => (
            <FormControl
              key={index}
              sx={{ minWidth: 165, flexShrink: 0, paddingTop: "8px" }}
              disabled={disabled}
            >
              <InputLabel sx={{ fontFamily: "Montserrat" }}>{label}</InputLabel>
              <Select
                multiple={multiple}
                value={selected || (multiple ? [] : "")}
                onChange={(e) => onChange?.(e.target.value)}
                input={<OutlinedInput label={label} />}
                renderValue={(selected) => {
                  if (multiple) {
                    return (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip
                            key={value}
                            label={value}
                            onDelete={
                              !disabled
                                ? () =>
                                    onChange?.(
                                      selected.filter((v) => v !== value),
                                    )
                                : undefined
                            }
                            deleteIcon={
                              !disabled ? (
                                <CancelIcon
                                  onMouseDown={(e) => e.stopPropagation()}
                                />
                              ) : undefined
                            }
                            size="small"
                          />
                        ))}
                      </Box>
                    );
                  }
                  return selected;
                }}
                IconComponent={KeyboardArrowDownIcon}
                MenuProps={{
                  PaperProps: {
                    style: {
                      maxHeight: 300,
                      width: 165,
                      fontFamily: "Montserrat",
                    },
                  },
                }}
                sx={{
                  backgroundColor: "#fff",
                  fontSize: "0.875rem",
                  fontFamily: "Montserrat",
                  "& .MuiSelect-select": { padding: "11px 0" },
                }}
              >
                {options.length > 0 ? (
                  options.map((option) => (
                    <MenuItem key={option} value={option}>
                      {multiple && (
                        <Checkbox
                          checked={selected.includes(option)}
                          size="small"
                        />
                      )}
                      <ListItemText
                        primary={option}
                        sx={{ fontFamily: "Montserrat" }}
                      />
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem disabled>No options available</MenuItem>
                )}
              </Select>
            </FormControl>
          ),
        )}
        {/* Date Range Filters */}
        <Box sx={{ minWidth: 165, flexShrink: 0, padding: "8px" }}>
          <TextField
            label="From Date"
            type="date"
            value={fromDate}
            onChange={handleFromDateChange}
            fullWidth
            size="small"
            disabled={disabled}
            sx={{
              backgroundColor: "#fff",
              fontSize: "0.875rem",
              fontFamily: "Montserrat",
            }}
          />
        </Box>
        <Box sx={{ minWidth: 165, flexShrink: 0, padding: "8px" }}>
          <TextField
            label="To Date"
            type="date"
            value={toDate}
            onChange={handleToDateChange}
            fullWidth
            size="small"
            disabled={disabled}
            sx={{
              backgroundColor: "#fff",
              fontSize: "0.875rem",
              fontFamily: "Montserrat",
            }}
          />
        </Box>
        {/* Buttons and Info Icon */}
        <Box
          sx={{
            display: "flex",
            justifyItems: "center",
            gap: 2,
            flexDirection: { xs: "column", sm: "row" },
            alignItems: "center",
            padding: { xs: "0 16px", sm: "0" },
            flexShrink: 0,
          }}
        >
          <Button
            variant="contained"
            size="medium"
            sx={{
              backgroundColor: "#FFA500",
              "&:hover": { backgroundColor: "#FF8C00" },
              width: { xs: "100%", sm: "auto" },
              fontFamily: "Montserrat",
              alignItems: "center",
            }}
            onClick={handleApplyFilters}
            disabled={disabled}
          >
            Apply
          </Button>
          <Button
            variant="contained"
            size="medium"
            sx={{
              backgroundColor: "#FFA500",
              "&:hover": { backgroundColor: "#FF8C00" },
              width: { xs: "100%", sm: "auto" },
              fontFamily: "Montserrat",
              alignItems: "center",
            }}
            onClick={handleResetFilters}
            disabled={disabled}
          >
            Reset
          </Button>
          <Info
            onClick={togglePopup}
            sx={{
              fontSize: 40,
              color: disabled ? "#ccc" : "#00c1d4",
              "&:hover": { color: disabled ? "#ccc" : "#0097a7" },
              cursor: disabled ? "not-allowed" : "pointer",
            }}
          />
        </Box>
      </Box>

      {/* Right-Side Popup (Drawer) */}
      <Drawer
        anchor="right"
        open={isPopupOpen}
        onClose={togglePopup}
        sx={{
          "& .MuiDrawer-paper": {
            width: 600,
            padding: 2,
            boxSizing: "border-box",
            fontFamily: "Montserrat",
            background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            borderTopLeftRadius: "25px",
            borderBottomLeftRadius: "25px",
            borderTopRightRadius: "25px",
            borderBottomRightRadius: "25px",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
            backdropFilter: "blur(10px)",
            marginRight: 2,
            marginTop: 2,
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontWeight: "bold",
              color: "#E25808",
              marginRight: 6,
              fontFamily: "Montserrat",
              textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
              textAlign: "center",
            }}
          >
            Activity Codes
          </Typography>
          <Box display="flex" justifyContent="flex-end">
            <ExportToExcel
              apiData={rows}
              columnDefs={columns}
              fileName={`StatMach_Activity Codes_${currentDate}`}
            />
          </Box>
          <IconButton
            onClick={togglePopup}
            sx={{
              marginLeft: "auto",
              padding: 0,
              color: "#C94607",
              fontSize: 15,
              fontWeight: "bold",
              border: "2px solid #C94607",
              borderRadius: "20px",
              "&:hover": { color: "#ffffff", bgcolor: "#C94607" },
              "&:focus": { outline: "none" },
            }}
          >
            <Close />
          </IconButton>
        </Box>
        <Box
          sx={{
            textAlign: "center",
            height: 3,
            marginBottom: 2,
            borderRadius: 2,
            background: "#C94607",
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.1)",
          }}
        />
        <DialogContent sx={{ padding: 0 }}>
          <Box sx={{ width: "100%", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.field}
                      onClick={() => handleSort(col.field)}
                      style={{
                        padding: "6px",
                        textAlign: "left",
                        fontWeight: "bold",
                        fontFamily: "Montserrat",
                        backgroundColor: "#ff6322",
                        color: "white",
                        whiteSpace: "nowrap",
                        fontSize: "0.75rem",
                        cursor: "pointer",
                        userSelect: "none",
                      }}
                    >
                      {col.headerName}
                      {sortConfig.key === col.field ? (
                        <span style={{ marginLeft: "5px" }}>
                          {sortConfig.direction === "asc" ? "▲" : "▼"}
                        </span>
                      ) : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedRows.map((row, index) => (
                  <tr
                    key={row.id}
                    style={{
                      backgroundColor:
                        index % 2 === 0
                          ? "rgba(255, 224, 224, 0.8)"
                          : "rgba(224, 255, 255, 0.8)",
                      fontFamily: "Montserrat",
                      fontWeight: 500,
                    }}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.field}
                        style={{
                          padding: "6px",
                          borderBottom: "1px solid #ddd",
                          fontSize: "0.75rem",
                          fontFamily: "Montserrat",
                        }}
                      >
                        {row[col.field]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        </DialogContent>
      </Drawer>
    </>
  );
}

export default NonAvailabilityNoavFilters;
