import {
  Box,
  Skeleton,
  TextField,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Chip,
  IconButton,
  Tooltip,
  InputAdornment,
} from "@mui/material";
import { Save, Check, Search } from "@mui/icons-material";
import { ExportToExcel } from "../../ExportComponent";
import { useEffect, useState, useCallback, useMemo, useRef, memo } from "react";
import { Bounce, toast } from "react-toastify";
import { useAuth } from "../../../Context/AuthUtils";
import { aixApi } from "../../../app/services/api";

// Validation helper
const validateInput = (field, value) => {
  switch (field) {
    case "FirstMailSentOn":
    case "DocsReceivedFromPilot":
    case "AppliedOn":
    case "RenewalOn":
    case "DocsHandedToSecurity":
      if (!value) return "This field is required.";
      break;
    case "PreSubmissionChecking":
    case "RenewalBase":
      if (!value) return "This field is required.";
      if (value.length > 20) return "Maximum 20 characters allowed.";
      if (!/^[a-zA-Z\s]*$/.test(value)) return "Only alphabets and spaces are allowed.";
      break;
    case "Remarks":
      if (value && value.length > 255) return "Maximum 255 characters allowed.";
      if (value && !/^[a-zA-Z\s]*$/.test(value)) return "Only alphabets and spaces are allowed.";
      break;
    default:
      break;
  }
  return null;
};

// Enhanced TextField Component
const EditableTextField = memo(
  ({
    rowId,
    field,
    value,
    isEditable,
    isHighlighted,
    onUpdate,
    isMultiline = false,
    isDate = false,
    maxChars = null,
  }) => {
    const [localValue, setLocalValue] = useState(value || "");
    const [error, setError] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const inputRef = useRef(null);

    useEffect(() => {
      setLocalValue(value || "");
    }, [value]);

    const handleChange = (e) => {
      let newValue = e.target.value;

      if (field === "PreSubmissionChecking" || field === "RenewalBase") {
        newValue = newValue.replace(/[^a-zA-Z\s]/g, "");
      }

      if (maxChars) {
        newValue = newValue.slice(0, maxChars);
      }

      setLocalValue(newValue);

      const validationError = validateInput(field, newValue);
      setError(validationError || "");
    };

    const handleBlur = () => {
      setIsEditing(false);
      if (localValue !== value) {
        onUpdate(rowId, field, localValue);
      }
    };

    const handleKeyPress = (e) => {
      if (e.key === "Enter" && !isMultiline) {
        handleBlur();
      }
    };

    const handleFocus = () => {
      setIsEditing(true);
    };

    if (!isEditable) {
      return (
        <Box
          sx={{
            minHeight: "32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "12px",
            color: "#666",
            backgroundColor: "#f9f9f9",
            borderRadius: "4px",
            padding: "4px 8px",
          }}
        >
          {localValue || "-"}
        </Box>
      );
    }

    return (
      <TextField
        ref={inputRef}
        type={isDate ? "date" : "text"}
        value={localValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onKeyPress={handleKeyPress}
        variant="outlined"
        size="small"
        multiline={isMultiline}
        rows={isMultiline ? 2 : 1}
        error={!!error}
        helperText={error || (maxChars ? `${localValue.length}/${maxChars}` : "")}
        InputProps={{
          style: {
            fontSize: "12px",
            backgroundColor: isHighlighted ? "#e8f5e8" : "white",
          },
          endAdornment: isEditing && (
            <InputAdornment position="end">
              <IconButton size="small" onClick={handleBlur}>
                <Check fontSize="small" />
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{
          width: "100%",
          "& .MuiOutlinedInput-root": {
            minHeight: isMultiline ? "auto" : "32px",
            "& fieldset": {
              borderColor: isHighlighted ? "#4caf50" : "#e0e0e0",
            },
            "&:hover fieldset": {
              borderColor: isHighlighted ? "#4caf50" : "#bdbdbd",
            },
            "&.Mui-focused fieldset": {
              borderColor: isHighlighted ? "#4caf50" : "#2196f3",
            },
          },
          "& .MuiFormHelperText-root": {
            fontSize: "10px",
            margin: "2px 0 0 0",
          },
        }}
      />
    );
  },
);

EditableTextField.displayName = "EditableTextField";

// Skeleton loader component
const SkeletonLoader = ({ rowsNum }) => (
  <Box sx={{ padding: 2 }}>
    {[...Array(rowsNum)].map((_, rowIndex) => (
      <Box key={rowIndex} sx={{ display: "flex", mb: 1, alignItems: "center" }}>
        {[...Array(15)].map((_, colIndex) => (
          <Skeleton key={colIndex} animation="wave" variant="rectangular" width={120} height={40} sx={{ mr: 1 }} />
        ))}
      </Box>
    ))}
  </Box>
);

const DocumentLicenseTable = ({ filteredData, status, adminDashboards, setFilteredData }) => {
  const { userEmail, accessToken } = useAuth();
  const [editedRows, setEditedRows] = useState({});
  const [userName, setUserName] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState("");
  const currentDate = new Date().toISOString().split("T")[0];

  // Set userName from userEmail
  useEffect(() => {
    if (userEmail) {
      setUserName(userEmail.split("@")[0] || "User");
    }
  }, [userEmail]);

  // Edit permissions
  const canEdit = useCallback(() => {
    return adminDashboards.includes("Licensing");
  }, [adminDashboards]);

  // Dependency-based editability and highlighting
  const getColumnEditability = useCallback(
    (row, field) => {
      const updatedRow = {
        ...row,
        ...editedRows[row.id],
      };

      const dependencyFields = [
        { field: "FirstMailSentOn", dependsOn: null },
        { field: "PreSubmissionChecking", dependsOn: "FirstMailSentOn" },
        { field: "DocsReceivedFromPilot", dependsOn: "PreSubmissionChecking" },
        { field: "AppliedOn", dependsOn: "DocsReceivedFromPilot" },
        { field: "RenewalBase", dependsOn: "AppliedOn" },
        { field: "RenewalOn", dependsOn: "RenewalBase" },
        { field: "Remarks", dependsOn: "RenewalOn" },
        // { field: "DocsHandedToSecurity", dependsOn: "RenewalOn" },
      ];

      const currentField = dependencyFields.find((dep) => dep.field === field);
      if (!currentField) return { isEditable: canEdit(), isHighlighted: canEdit() };

      if (!currentField.dependsOn) return { isEditable: canEdit(), isHighlighted: canEdit() };

      const dependsOnValue = updatedRow[currentField.dependsOn];
      const isEditable = canEdit() && !!dependsOnValue;
      const isHighlighted = isEditable;

      return { isEditable, isHighlighted };
    },
    [canEdit, editedRows],
  );

  // Update handler
  const handleUpdate = useCallback((id, field, value) => {
    setEditedRows((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  }, []);

  // Save handler with validation
  const handleSave = useCallback(
    async (row) => {
      if (!canEdit()) return;

      const updatedRow = {
        ...row,
        ...editedRows[row.id],
      };

      // Validation: Ensure columns are filled in sequence
      const fieldsInOrder = [
        { field: "FirstMailSentOn", value: updatedRow.FirstMailSentOn },
        { field: "PreSubmissionChecking", value: updatedRow.PreSubmissionChecking },
        { field: "DocsReceivedFromPilot", value: updatedRow.DocsReceivedFromPilot },
        { field: "AppliedOn", value: updatedRow.AppliedOn },
        { field: "RenewalBase", value: updatedRow.RenewalBase },
        { field: "RenewalOn", value: updatedRow.RenewalOn },
        // { field: "DocsHandedToSecurity", value: updatedRow.DocsHandedToSecurity },
      ];

      // Validate sequence
      for (let i = 1; i < fieldsInOrder.length; i++) {
        if (fieldsInOrder[i].value && !fieldsInOrder[i - 1].value) {
          toast.error(`${fieldsInOrder[i - 1].field} must be filled before ${fieldsInOrder[i].field}.`, {
            position: "top-center",
            autoClose: 2000,
            theme: "colored",
            transition: Bounce,
          });
          return;
        }
      }

      // Validate individual fields
      for (const fieldDef of fieldsInOrder) {
        if (fieldDef.value) {
          const err = validateInput(fieldDef.field, fieldDef.value);
          if (err) {
            toast.error(`Error in ${fieldDef.field}: ${err}`, {
              position: "top-center",
              autoClose: 2000,
              theme: "colored",
              transition: Bounce,
            });
            return;
          }
        }
      }

      // Validate Remarks
      if (updatedRow.Remarks) {
        const err = validateInput("Remarks", updatedRow.Remarks);
        if (err) {
          toast.error(`Error in Remarks: ${err}`, {
            position: "top-center",
            autoClose: 2000,
            theme: "colored",
            transition: Bounce,
          });
          return;
        }
      }

      const payload = {
        StaffId: updatedRow.ID,
        DocNo: updatedRow.DocNo,
        DocType: updatedRow.DocType,
        First_Mail_Sent_On: updatedRow.FirstMailSentOn,
        Pre_Submission_Checking: updatedRow.PreSubmissionChecking,
        Docs_Received_from_Pilot: updatedRow.DocsReceivedFromPilot,
        Applied_On: updatedRow.AppliedOn,
        Renewal_Base: updatedRow.RenewalBase,
        Renewal_Done_On: updatedRow.RenewalOn,
        // Docs_Handed_to_Security: updatedRow.DocsHandedToSecurity,
        Remarks: updatedRow.Remarks,
        Updated_By: userName,
      };

      try {
        await aixApi.post(`/insertOrUpdateLicense`, payload, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });

        // Update filteredData locally
        setFilteredData((prevData) =>
          prevData.map((item) => {
            const match =
              item.ID === updatedRow.ID &&
              item.DocNo === updatedRow.DocNo &&
              item.DocType === updatedRow.DocType;

            if (!match) return item;

            return {
              ...item,
              First_Mail_Sent_On: updatedRow.FirstMailSentOn,
              Pre_Submission_Checking: updatedRow.PreSubmissionChecking,
              Docs_Received_from_Pilot: updatedRow.DocsReceivedFromPilot,
              Applied_On: updatedRow.AppliedOn,
              Renewal_Base: updatedRow.RenewalBase,
              Renewal_Done_On: updatedRow.RenewalOn,
              // Docs_Handed_to_Security: updatedRow.DocsHandedToSecurity,
              Remarks: updatedRow.Remarks,
            };
          })
        );

        // Clear edited state for this row
        setEditedRows((prev) => {
          const newState = { ...prev };
          delete newState[row.id];
          return newState;
        });

        toast.success("Data updated successfully!", {
          position: "top-center",
          autoClose: 1500,
          theme: "colored",
          transition: Bounce,
        });
      } catch (error) {
        console.error("Error saving data:", error);
        toast.error("Failed to update data.", {
          position: "top-center",
          autoClose: 1500,
          theme: "colored",
          transition: Bounce,
        });
      }
    },
    [canEdit, editedRows, userName, accessToken, setFilteredData],
  );

  // Data preparation with unique key handling
  const rows = useMemo(() => {
    const uniqueRows = new Map();

    filteredData.forEach((row) => {
      const key = `${row.ID}-${row.DocNo}-${row.DocType}`;
      if (!uniqueRows.has(key)) {
        uniqueRows.set(key, {
          id: key,
          ID: row.ID,
          Name: row.Name,
          DocType: row.DocType,
          DocNo: row.DocNo,
          ExpiryDate: row.ExpiryDate,
          CrewStatus: row.CrewStatus,
          Base: row.Base,
          FleetType: row.FleetType,
          Rank: row.RankCode,
          SimDoneDate: row.SimDoneDate,
          FirstMailSentOn: row.First_Mail_Sent_On || "",
          PreSubmissionChecking: row.Pre_Submission_Checking || "",
          DocsReceivedFromPilot: row.Docs_Received_from_Pilot || "",
          AppliedOn: row.Applied_On || "",
          RenewalBase: row.Renewal_Base || "",
          RenewalOn: row.Renewal_Done_On || "",
          // DocsHandedToSecurity: row.Docs_Handed_to_Security || "",
          Remarks: row.Remarks || "",
          EGCAId: row.ECGA_Id || "",
        });
      }
    });

    return Array.from(uniqueRows.values());
  }, [filteredData]);

  // Search functionality
  const filteredRows = useMemo(() => {
    if (!searchTerm) return rows;

    return rows.filter((row) =>
      Object.values(row).some((value) => String(value).toLowerCase().includes(searchTerm.toLowerCase())),
    );
  }, [rows, searchTerm]);

  // Pagination handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(Number.parseInt(event.target.value, 10));
    setPage(0);
  };

  // Get paginated rows
  const paginatedRows = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return filteredRows.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredRows, page, rowsPerPage]);

  if (status === "loading") {
    return <SkeletonLoader rowsNum={10} />;
  }

  const tableColumns = [
    { label: "ID", field: "ID", headerName: "ID", width: 60 },
    { label: "Name", field: "Name", headerName: "Name", width: 140 },
    { label: "Rank", field: "Rank", headerName: "Rank", width: 70 },
    { label: "Crew Status", field: "CrewStatus", headerName: "Crew Status", width: 90 },
    { label: "Base", field: "Base", headerName: "Base", width: 70 },
    { label: "Fleet Type", field: "FleetType", headerName: "Fleet Type", width: 80 },
    { label: "Doc Type", field: "DocType", headerName: "Doc Type", width: 100 },
    { label: "Expiry Date", field: "ExpiryDate", headerName: "Expiry Date", width: 100 },
    { label: "Sim Done Date", field: "SimDoneDate", headerName: "Sim Done Date", width: 100 },
    { label: "First Mail Sent On", field: "FirstMailSentOn", headerName: "First Mail Sent On", width: 130 },
    { label: "Pre Submission Checking", field: "PreSubmissionChecking", headerName: "Pre Submission Checking", width: 130 },
    { label: "Docs Received From Pilot", field: "DocsReceivedFromPilot", headerName: "Docs Received From Pilot", width: 130 },
    { label: "Applied On", field: "AppliedOn", headerName: "Applied On", width: 130 },
    { label: "Renewal Base", field: "RenewalBase", headerName: "Renewal Base", width: 150 },
    { label: "Renewal On", field: "RenewalOn", headerName: "Renewal On", width: 130 },
    { label: "Remarks", field: "Remarks", headerName: "Remarks", width: 200 },
    { label: "EGCA ID", field: "EGCAId", headerName: "EGCA ID", width: 90 },
    { label: "Actions", field: "actions", headerName: "Actions", width: 80 },
  ];

  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #f8f9fa, #e9ecef)",
        borderRadius: "12px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        padding: 3,
      }}
    >
      <Box display="flex" alignItems="center" justifyContent="space-between" marginBottom={3}>
        <Box display="flex" alignItems="center">
          <Typography
            variant="h4"
            sx={{
              fontWeight: "700",
              color: "#2c3e50",
              marginRight: 2,
              fontFamily: "Montserrat",
            }}
          >
            License Management
          </Typography>
          <Chip label={`${filteredRows.length} Records`} color="primary" variant="outlined" size="small" />
        </Box>

        <Box display="flex" alignItems="center" gap={2}>
          <TextField
            placeholder="Search records..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 250 }}
          />
          <ExportToExcel apiData={filteredRows} columnDefs={tableColumns} fileName={`License_Details_${currentDate}`} />
        </Box>
      </Box>

      <TableContainer
        component={Paper}
        sx={{
          maxHeight: 650,
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          borderRadius: "8px",
          overflow: "auto",
          "&::-webkit-scrollbar": {
            width: "6px",
            height: "6px",
          },
          "&::-webkit-scrollbar-track": {
            background: "#f1f1f1",
            borderRadius: "3px",
          },
          "&::-webkit-scrollbar-thumb": {
            background: "#c1c1c1",
            borderRadius: "3px",
            "&:hover": {
              background: "#a8a8a8",
            },
          },
        }}
      >
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {tableColumns.map((col) => (
                <TableCell
                  key={col.label}
                  sx={{
                    backgroundColor: "#ff6322",
                    color: "white",
                    fontWeight: "600",
                    fontFamily: "Montserrat",
                    fontSize: "11px",
                    textAlign: "center",
                    minWidth: col.width,
                    padding: "8px 4px",
                    borderRight: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {paginatedRows.map((row, index) => {
              const hasChanges = editedRows[row.id] && Object.keys(editedRows[row.id]).length > 0;

              return (
                <TableRow
                  key={row.id}
                  sx={{
                    height: 50,
                    backgroundColor: hasChanges
                      ? "rgba(255, 193, 7, 0.1)"
                      : index % 2 === 0
                        ? "rgba(248, 249, 250, 0.8)"
                        : "white",
                    "&:hover": {
                      backgroundColor: "rgba(33, 150, 243, 0.08)",
                    },
                    transition: "background-color 0.2s ease",
                  }}
                >
                  <TableCell sx={{ textAlign: "center", fontSize: "11px", padding: "4px" }}>{row.ID}</TableCell>
                  <TableCell sx={{ fontSize: "11px", padding: "4px", maxWidth: 140 }}>
                    <Tooltip title={row.Name}>
                      <Box sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.Name}</Box>
                    </Tooltip>
                  </TableCell>
                  <TableCell sx={{ textAlign: "center", fontSize: "11px", padding: "4px" }}>{row.Rank}</TableCell>
                  <TableCell sx={{ textAlign: "center", padding: "4px" }}>
                    {row.CrewStatus}
                  </TableCell>
                  <TableCell sx={{ textAlign: "center", fontSize: "11px", padding: "4px" }}>{row.Base}</TableCell>
                  <TableCell sx={{ textAlign: "center", fontSize: "11px", padding: "4px" }}>{row.FleetType}</TableCell>
                  <TableCell sx={{ textAlign: "center", fontSize: "11px", padding: "4px" }}>{row.DocType}</TableCell>
                  <TableCell sx={{ textAlign: "center", fontSize: "11px", padding: "4px" }}>{row.ExpiryDate}</TableCell>
                  <TableCell sx={{ textAlign: "center", fontSize: "11px", padding: "4px" }}>
                    {row.SimDoneDate}
                  </TableCell>

                  {[
                    { field: "FirstMailSentOn", isDate: true },
                    { field: "PreSubmissionChecking", maxChars: 20 },
                    { field: "DocsReceivedFromPilot", isDate: true },
                    { field: "AppliedOn", isDate: true },
                    { field: "RenewalBase", maxChars: 20 },
                    { field: "RenewalOn", isDate: true },
                    { field: "Remarks", isMultiline: true, maxChars: 255 },
                  ].map(({ field, isDate, maxChars, isMultiline }) => {
                    const { isEditable, isHighlighted } = getColumnEditability(row, field);
                    const currentValue = editedRows[row.id]?.[field] ?? row[field];

                    return (
                      <TableCell key={field} sx={{ padding: "2px" }}>
                        <EditableTextField
                          rowId={row.id}
                          field={field}
                          value={currentValue}
                          isEditable={isEditable}
                          isHighlighted={isHighlighted}
                          onUpdate={handleUpdate}
                          isDate={isDate}
                          isMultiline={isMultiline}
                          maxChars={maxChars}
                        />
                      </TableCell>
                    );
                  })}

                  <TableCell sx={{ textAlign: "center", fontSize: "11px", padding: "4px" }}>{row.EGCAId}</TableCell>

                  <TableCell sx={{ textAlign: "center", padding: "2px" }}>
                    {canEdit() && (
                      <Tooltip title={hasChanges ? "Save changes" : "No changes to save"}>
                        <span>
                          <IconButton
                            onClick={() => handleSave(row)}
                            disabled={!hasChanges}
                            size="small"
                            sx={{
                              backgroundColor: hasChanges ? "#27ae60" : "#bdc3c7",
                              color: "white",
                              "&:hover": {
                                backgroundColor: hasChanges ? "#229954" : "#95a5a6",
                              },
                              "&:disabled": {
                                backgroundColor: "#ecf0f1",
                                color: "#bdc3c7",
                              },
                            }}
                          >
                            <Save fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[15, 25, 50, 100]}
        component="div"
        count={filteredRows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          backgroundColor: "white",
          borderRadius: "0 0 8px 8px",
          "& .MuiTablePagination-toolbar": {
            fontFamily: "Montserrat",
            fontSize: "12px",
          },
          "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
            fontFamily: "Montserrat",
            fontSize: "12px",
          },
        }}
      />
    </Box>
  );
};

export default DocumentLicenseTable;