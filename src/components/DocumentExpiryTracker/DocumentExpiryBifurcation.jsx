import { useState, useEffect } from "react";
import {
  Box,
  Button,
  Chip,
  Typography,
  Alert,
  Autocomplete,
  TextField
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { ExportToExcel } from "../ExportComponent";
// import AirplaneLoader from "../Loader/AirplaneLoader";

// Function to filter crew data by selected document types and status
function filterCrewByDocuments(crewDocuments, documentTypes, statuses) {
  const crewMap = {};

  // Group documents by CrewID and filter by selected document types and statuses
  crewDocuments.forEach(({ CrewID, DocType, DocStatus, ExpiryDate }) => {
    if (documentTypes.includes(DocType) && statuses.includes(DocStatus)) {
      if (!crewMap[CrewID]) crewMap[CrewID] = [];
      crewMap[CrewID].push({ DocType, ExpiryDate });
    }
  });

  // Filter crews who have all selected documents in the desired statuses
  return Object.keys(crewMap)
    .filter((CrewID) =>
      documentTypes.every((type) =>
        crewMap[CrewID].some((doc) => doc.DocType === type)
      )
    )
    .map((CrewID) => ({
      CrewID,
      expiryDates: crewMap[CrewID].reduce((acc, doc) => {
        acc[doc.DocType] = doc.ExpiryDate;
        return acc;
      }, {})
    }));
}

const DocumentExpiryBifurcation = ({ data }) => {
  const [filters, setFilters] = useState({
    documentType1: [],
    documentStatus1: [],
    documentType2: [],
    documentStatus2: []
  });

  const [filteredData, setFilteredData] = useState([]);
  const [dropdownOptions, setDropdownOptions] = useState({
    documentType: [],
    documentStatus: []
  });
  const [filteredStatusOptions1, setFilteredStatusOptions1] = useState([]);
  const [filteredStatusOptions2, setFilteredStatusOptions2] = useState([]);
  const [filteredDataStatus, setFilteredDataStatus] = useState(true);
  const currentDate = new Date().toISOString().split("T")[0];

  // Prepare unique document types and statuses from data
  useEffect(() => {
    if (data) {
      const uniqueDocumentTypes = Array.from(
        new Set(data.map((item) => item.DocType))
      );
      const uniqueDocumentStatuses = Array.from(
        new Set(data.map((item) => item.DocStatus))
      );

      setDropdownOptions({
        documentType: uniqueDocumentTypes,
        documentStatus: uniqueDocumentStatuses
      });
    }
  }, [data]);

  // Filter document statuses based on selected document types
  useEffect(() => {
    if (filters.documentType1.length) {
      const relevantStatuses1 = Array.from(
        new Set(
          data
            .filter((item) => filters.documentType1.includes(item.DocType))
            .map((item) => item.DocStatus)
        )
      );
      setFilteredStatusOptions1(relevantStatuses1);
    } else {
      setFilteredStatusOptions1([]);
    }
  }, [filters.documentType1, data]);

  useEffect(() => {
    if (filters.documentType2.length) {
      const relevantStatuses2 = Array.from(
        new Set(
          data
            .filter((item) => filters.documentType2.includes(item.DocType))
            .map((item) => item.DocStatus)
        )
      );
      setFilteredStatusOptions2(relevantStatuses2);
    } else {
      setFilteredStatusOptions2([]);
    }
  }, [filters.documentType2, data]);

  // Apply filters to data using filterCrewByDocuments
  useEffect(() => {
    if (data) {
      const crewDocuments = data.map((row) => ({
        CrewID: row.ID,
        DocType: row.DocType,
        DocStatus: row.DocStatus,
        ExpiryDate: row.ExpiryDate
      }));

      const validCrewIds1 = filterCrewByDocuments(
        crewDocuments,
        filters.documentType1,
        filters.documentStatus1
      );

      const filteredData = data
        .filter(
          (item) =>
            validCrewIds1.some((validCrew) => validCrew.CrewID === item.ID) &&
            (filters.documentType2.length === 0 ||
              filters.documentType2.includes(item.DocType)) &&
            (filters.documentStatus2.length === 0 ||
              filters.documentStatus2.includes(item.DocStatus))
        )
        .map((item) => {
          const validCrew = validCrewIds1.find(
            (validCrew) => validCrew.CrewID === item.ID
          );
          return {
            ...item,
            DocStatus1: validCrew
              ? validCrew.expiryDates[filters.documentType1[0]]
              : null
          };
        });

      setFilteredData(filteredData);
    }
    setFilteredDataStatus(true);
  }, [data, filters]);

  // Handle filter change
  const handleFilterChange = (filterName, value) => {
    setFilters((prev) => ({ ...prev, [filterName]: value }));
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilters({
      documentType1: [],
      documentStatus1: [],
      documentType2: [],
      documentStatus2: []
    });
  };

  // Prepare rows for the DataGrid
  const rows = filteredData.map((row, index) => {
    const docType1 = filters.documentType1.join(", ");
    const docStatus1 = row.DocStatus1;

    return {
      id: index,
      ID: row.ID,
      Name: row.Name,
      Base: row.Base,
      RankCode: row.RankCode,
      DOJ: row.DOJ,
      CrewStatus: row.CrewStatus,
      CrewType: row.CrewType,
      DocStatus: row.DocStatus,
      FleetType: row.FleetType,
      DocType: row.DocType,
      DocNo: row.DocNo,
      IssueDate: row.IssueDate,
      ExpiryDate: row.ExpiryDate,
      employmentEndDate: row.EmploymentEnd,
      Delta: row.Delta,
      CurrentRosterCode: row.CurrentRosterCode,
      DocType1: docType1,
      DocStatus1: docStatus1
    };
  });

  // Column definitions
  const columns = [
    { field: "ID", headerName: "ID", flex: 1 },
    { field: "Name", headerName: "Name", flex: 2 },
    { field: "DocType1", headerName: "Doc/Qual Type1", flex: 1.2 },
    { field: "DocStatus1", headerName: "Doc/Qual ExpiryDate1", flex: 1.2 },
    { field: "DocType", headerName: "Doc/Qual Type2", flex: 1.2 },
    { field: "DocStatus", headerName: "Doc/Qual Status2", flex: 1.2 },
    // { field: "CrewType", headerName: "Crew Type", flex: 1 },
    { field: "CrewStatus", headerName: "Crew Status", flex: 1 },
    { field: "Base", headerName: "Base", flex: 0.6 },
    { field: "FleetType", headerName: "Fleet", flex: 1 },
    { field: "RankCode", headerName: "Rank", flex: 1 },
    { field: "DOJ", headerName: "DOJ", flex: 1 },
    { field: "DocNo", headerName: "Doc/Qual No.", flex: 1 },
    { field: "IssueDate", headerName: "Issue Date", flex: 1 },
    { field: "ExpiryDate", headerName: "Expiry Date", flex: 1 },
    // { field: "employmentEndDate", headerName: "Employment End Date", flex: 1 },
    { field: "Delta", headerName: "Delta", flex: 0.6 },
    { field: "CurrentRosterCode", headerName: "Roster Code", flex: 1 }
  ];

  // If status is loading, show airplane loader
  // if (status === "loading") {
  //   return <AirplaneLoader message="Loading Document Expiry Bifurcation..." />;
  // }

  const autocompleteStyle = {
    width: "205px",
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

  return (
    <Box sx={{ padding: "16px" }}>
      <Box display="flex" alignItems="center" marginBottom={2}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: "bold",
            color: "#c71b27ff",
            marginRight: 2,
            fontFamily: "Montserrat"
          }}
        >
          Doc/Qual Expiry Comparison
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
            height: 3,
            background: "linear-gradient(to right, #c71b27ff, transparent)"
          }}
        />
        <Box>
          <ExportToExcel
            apiData={rows}
            columnDefs={columns}
            fileName={`StatMach_Doc/Qual Expiry Comparison Report_${currentDate}`}
            documentType1={filters.documentType1}
            documentStatus1={filters.documentStatus1}
            documentType2={filters.documentType2}
            documentStatus2={filters.documentStatus2}
          />
        </Box>
      </Box>

      {/* Filters Section */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
          marginBottom: 2
        }}
      >
        {/* First Document Type and Status */}
        <Box>
          <Autocomplete
            multiple
            id="documentType1"
            options={dropdownOptions.documentType}
            value={filters.documentType1}
            onChange={(_, newValue) =>
              handleFilterChange("documentType1", newValue)
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Doc/Qual Type 1"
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

        <Box>
          <Autocomplete
            multiple
            id="documentStatus1"
            options={filteredStatusOptions1}
            value={filters.documentStatus1}
            onChange={(_, newValue) =>
              handleFilterChange("documentStatus1", newValue)
            }
            disabled={!filters.documentType1.length}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Doc/Qual Status 1"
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

        {/* AND Text */}
        <Typography
          variant="h5"
          alignItems="center"
          fontWeight="bold"
          color="#FF6600"
          fontFamily="Montserrat"
        >
          AND
        </Typography>

        {/* Second Document Type and Status */}
        <Box>
          <Autocomplete
            multiple
            id="documentType2"
            options={dropdownOptions.documentType}
            value={filters.documentType2}
            onChange={(_, newValue) =>
              handleFilterChange("documentType2", newValue)
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Doc/Qual Type 2"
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

        <Box>
          <Autocomplete
            multiple
            id="documentStatus2"
            options={filteredStatusOptions2}
            value={filters.documentStatus2}
            onChange={(_, newValue) =>
              handleFilterChange("documentStatus2", newValue)
            }
            disabled={!filters.documentType2.length}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Doc/Qual Status 2"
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

        {/* Reset Button */}
        <Box>
          <Button
            variant="contained"
            onClick={handleResetFilters}
            sx={{
              height: "40px",
              backgroundColor: "#ff6322",
              "&:hover": { backgroundColor: "#FF8C00" },
              fontSize: "16px",
              fontWeight: "medium",
              fontFamily: "Montserrat",
              px: 4
            }}
          >
            Reset
          </Button>
        </Box>
      </Box>

      {/* Data Grid */}
      {filteredDataStatus ? (
        <Box sx={{ height: 500, width: "100%" }}>
          <DataGrid
            rows={rows}
            columns={columns}
            disableRowSelectionOnClick
            // slots={{ toolbar: GridToolbar }}
            sx={{
              "& .MuiDataGrid-row:nth-of-type(odd)": {
                backgroundColor: "rgba(255, 224, 224, 0.8)",
                fontFamily: "Montserrat",
                fontWeight: "medium"
              },
              "& .MuiDataGrid-row:nth-of-type(even)": {
                backgroundColor: "rgba(224, 255, 255, 0.8)",
                fontFamily: "Montserrat",
                fontWeight: "medium"
              },
              "& .MuiDataGrid-columnHeader": {
                fontWeight: "bold",
                fontFamily: "Montserrat",
                backgroundColor: "#c71b27ff",
                color: "white"
              },
              // For the headers
              "& .MuiDataGrid-columnHeaderTitle": {
                whiteSpace: "normal", // Enable wrapping
                overflow: "hidden",
                wordBreak: "break-word",
                lineHeight: "1.2",
                textAlign: "center",
                display: "flex",
                flexWrap: "wrap", // Allow wrapping
                justifyContent: "center",
                alignItems: "center"
              }
            }}
          />
        </Box>
      ) : (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "300px"
          }}
        >
          <Alert severity="info">No data available</Alert>
        </Box>
      )}
    </Box>
  );
};

export default DocumentExpiryBifurcation;
