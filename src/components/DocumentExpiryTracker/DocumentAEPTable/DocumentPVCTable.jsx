import { Box, Button, Skeleton, TextField, Typography } from "@mui/material";
import { ExportToExcel } from "../../ExportComponent";
import { useEffect, useState, useCallback, useMemo, useRef, memo } from "react";
import { Bounce, toast } from "react-toastify";
import { DataGrid } from "@mui/x-data-grid";
import { useAuth } from "../../../Context/AuthUtils";
import { aixApi } from "../../../app/services/api";

// Generic TextField Component for all editable fields
const EditableTextField = memo(({ 
  params, 
  isEditable, 
  localEditValues, 
  editedRows, 
  onUpdate, 
  field, 
  isMultiline = false,
  isDate = false,
  maxChars = null,
  isHighlighted = false
}) => {
  const [inputValue, setInputValue] = useState(
    localEditValues[params.row.id]?.[field] ?? 
    editedRows[params.row.id]?.[field] ?? 
    params.value ?? 
    ""
  );
  const timerRef = useRef(null);

  const handleChange = useCallback((e) => {
    const newValue = maxChars ? e.target.value.slice(0, maxChars) : e.target.value;
    setInputValue(newValue);
    
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      onUpdate(params.row.id, field, newValue);
    }, 300);
  }, [maxChars, onUpdate, params.row.id, field]);

  useEffect(() => {
    const newValue = localEditValues[params.row.id]?.[field] ?? 
                    editedRows[params.row.id]?.[field] ?? 
                    params.value ?? 
                    "";
    setInputValue(maxChars ? newValue.slice(0, maxChars) : newValue);
  }, [params.value, params.row.id, localEditValues, editedRows, field, maxChars]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <Box sx={{ width: "100%", p: 0.5 }}>
      <TextField
        type={isDate ? "date" : "text"}
        value={inputValue}
        variant="outlined"
        size="small"
        multiline={isMultiline}
        rows={isMultiline ? 2 : 1}
        disabled={!isEditable}
        onChange={handleChange}
        inputProps={{
          maxLength: maxChars,
          style: {
            fontSize: "13px",
            padding: isDate ? "4px" : "8px",
            backgroundColor: isEditable && isHighlighted ? "#e6ffed" : isEditable ? "white" : "#f5f5f5",
            textAlign: isMultiline ? "left" : "center",
            cursor: isEditable ? "text" : "not-allowed"
          }
        }}
        sx={{
          width: "100%",
          "& .MuiOutlinedInput-root": {
            height: isMultiline ? "auto" : "40px",
            "&.Mui-disabled": {
              backgroundColor: "#f5f5f5"
            }
          }
        }}
        helperText={isEditable && maxChars ? `${inputValue.length}/${maxChars} characters` : null}
      />
    </Box>
  );
});

EditableTextField.displayName = 'EditableTextField';

// Skeleton loader component
const SkeletonLoader = ({ columns, rowsNum }) => (
  <Box sx={{ boxShadow: 8, padding: 2 }}>
    {[...Array(rowsNum)].map((_, rowIndex) => (
      <Box key={rowIndex} sx={{ display: "flex", mb: 1, alignItems: "center" }}>
        {columns.map((col, colIndex) => (
          <Skeleton
            key={colIndex}
            animation="wave"
            variant="rectangular"
            width={col.width || 100}
            height={30}
            sx={{ mr: 2 }}
          />
        ))}
      </Box>
    ))}
  </Box>
);

const DocumentPVCTable = ({ filteredData, status, adminDashboards }) => {
  const { userEmail, accessToken } = useAuth();
  const [editedRows, setEditedRows] = useState({});
  const [userName, setUserName] = useState("");
  const [localEditValues, setLocalEditValues] = useState({});
  const debounceTimerRef = useRef(null);
  const currentDate = new Date().toISOString().split("T")[0];

  // Set userName from userEmail
  useEffect(() => {
    if (userEmail) {
      setUserName(userEmail.split("@")[0] || "User");
    }
  }, [userEmail]);

  // Edit permissions
  const canEdit = useCallback(() => {
    return adminDashboards.includes("PVC"); // Fixed from "AEP" to "PVC"
  }, [adminDashboards]);

  // Dependency-based editability and highlighting
  const getColumnEditability = useCallback((row, field, localEditValues, editedRows) => {
    const updatedRow = {
      ...row,
      ...editedRows[row.id],
      ...localEditValues[row.id]
    };

    const dependencyFields = [
      { field: "BCASPVCNo", dependsOn: null },
      { field: "PVCReceivedFromCrew", dependsOn: "BCASPVCNo" },
      { field: "PVCHandedToSecurity", dependsOn: "PVCReceivedFromCrew" },
      { field: "PVCReceivedFromBCAS", dependsOn: "PVCHandedToSecurity" },
      { field: "PVCUpdatedWithBCAS", dependsOn: "PVCReceivedFromBCAS" },
      { field: "DocumentsSubmittedToBCAS", dependsOn: "PVCUpdatedWithBCAS" },
      { field: "DocsHandedToSecurity", dependsOn: "DocumentsSubmittedToBCAS" }
    ];

    const currentField = dependencyFields.find((dep) => dep.field === field);
    if (!currentField.dependsOn) return { isEditable: canEdit(row), isHighlighted: canEdit(row) };

    const dependsOnValue = updatedRow[currentField.dependsOn];
    const isEditable = canEdit(row) && !!dependsOnValue;
    const isHighlighted = isEditable;

    return { isEditable, isHighlighted };
  }, [canEdit]);

  // Update handlers
  const handleLocalUpdate = useCallback((id, field, value) => {
    setLocalEditValues(prev => ({
      ...prev,
      [id]: { ...prev[id], [field]: value }
    }));

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      setEditedRows(prev => ({
        ...prev,
        [id]: { ...prev[id], [field]: value }
      }));
    }, 300);
  }, []);

  // Save handler with validation
  const handleSave = useCallback(async (row) => {
    if (!canEdit(row)) return;

    const updatedRow = { 
      ...row, 
      ...editedRows[row.id],
      ...localEditValues[row.id]
    };

    // Validation: Ensure columns are filled in sequence
    const fieldsInOrder = [
      { field: "BCASPVCNo", value: updatedRow.BCASPVCNo },
      { field: "PVCReceivedFromCrew", value: updatedRow.PVCReceivedFromCrew },
      { field: "PVCHandedToSecurity", value: updatedRow.PVCHandedToSecurity },
      { field: "PVCReceivedFromBCAS", value: updatedRow.PVCReceivedFromBCAS },
      { field: "PVCUpdatedWithBCAS", value: updatedRow.PVCUpdatedWithBCAS },
      { field: "DocumentsSubmittedToBCAS", value: updatedRow.DocumentsSubmittedToBCAS },
      { field: "DocsHandedToSecurity", value: updatedRow.DocsHandedToSecurity }
    ];

    for (let i = 1; i < fieldsInOrder.length; i++) {
      if (fieldsInOrder[i].value && !fieldsInOrder[i - 1].value) {
        toast.error(`${fieldsInOrder[i - 1].field} must be filled before ${fieldsInOrder[i].field}.`, {
          position: "top-center",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          theme: "colored",
          transition: Bounce
        });
        return;
      }
    }

    const payload = {
      StaffId: updatedRow.ID,
      DocNo: updatedRow.DocNo,
      BCAS_PVC_No: updatedRow.BCASPVCNo,
      Crew_Received_Date: updatedRow.PVCReceivedFromCrew,
      Security_Handed_Date: updatedRow.PVCHandedToSecurity,
      BCAS_Received_Date: updatedRow.PVCReceivedFromBCAS,
      BCAS_Updated_Date: updatedRow.PVCUpdatedWithBCAS,
      Documents_Submitted_Date: updatedRow.DocumentsSubmittedToBCAS,
      Docs_Handed_to_Security: updatedRow.DocsHandedToSecurity,
      PVC_Remark: updatedRow.Remarks,
      Updated_By: userName
    };

    try {
      await aixApi.post(`/insertOrUpdatePVC`, payload, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      setLocalEditValues(prev => {
        const newValues = { ...prev };
        delete newValues[row.id];
        return newValues;
      });

      toast.success("Data updated successfully!", {
        position: "top-center",
        autoClose: 1500,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        theme: "colored",
        transition: Bounce
      });
    } catch (error) {
      console.error("Error saving data:", error);
      toast.error("Failed to update data.", {
        position: "top-center",
        autoClose: 1500,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        theme: "colored",
        transition: Bounce
      });
    }
  }, [canEdit, editedRows, localEditValues, userName, accessToken]);

  // Data preparation
  const rows = useMemo(() => filteredData.map((row) => ({
    id: row.ID,
    ID: row.ID,
    Name: row.Name,
    DocStatus: row.DocStatus,
    DocNo: row.DocNo,
    IssueDate: row.IssueDate,
    ExpiryDate: row.ExpiryDate,
    CrewStatus: row.CrewStatus,
    Base: row.Base,
    FleetType: row.FleetType,
    Rank: row.RankCode,
    DOJ: row.DOJ,
    BCASPVCNo: row.BCAS_PVC_No || "",
    PVCReceivedFromCrew: row.Crew_Received_Date || "",
    PVCHandedToSecurity: row.Security_Handed_Date || "",
    PVCReceivedFromBCAS: row.BCAS_Received_Date || "",
    PVCUpdatedWithBCAS: row.BCAS_Updated_Date || "",
    DocsHandedToSecurity: row.Docs_Handed_to_Security || "",
    DocumentsSubmittedToBCAS: row.Documents_Submitted_Date || "",
    Remarks: row.PVC_Remark || ""
  })), [filteredData]);

  // Column definitions
  const columns = useMemo(() => [
    { field: "ID", headerName: "ID", width: 100, headerAlign: "center", align: "center" },
    { field: "Name", headerName: "Name", width: 180, headerAlign: "center", align: "center" },
    { field: "DocStatus", headerName: "AEP Status", width: 120, headerAlign: "center", align: "center" },
    { field: "Base", headerName: "Base", width: 100, headerAlign: "center", align: "center" },
    { field: "IssueDate", headerName: "Issue Date", width: 120, sortable: true },
    { field: "ExpiryDate", headerName: "Expiry Date", width: 120, sortable: true },
    { field: "DocNo", headerName: "AEP No", width: 150, headerAlign: "center", align: "center" },
    { field: "CrewStatus", headerName: "Crew Status", width: 130, headerAlign: "center", align: "center" },
    { field: "FleetType", headerName: "Fleet Type", width: 100, headerAlign: "center", align: "center" },
    { field: "Rank", headerName: "Rank", width: 100, headerAlign: "center", align: "center" },
    { field: "DOJ", headerName: "DOJ", width: 120, sortable: true },
    {
      field: "BCASPVCNo",
      headerName: "BCAS PVC No",
      width: 180,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => {
        const { isEditable, isHighlighted } = getColumnEditability(params.row, "BCASPVCNo", localEditValues, editedRows);
        return (
          <EditableTextField
            params={params}
            isEditable={isEditable}
            localEditValues={localEditValues}
            editedRows={editedRows}
            onUpdate={handleLocalUpdate}
            field="BCASPVCNo"
            isHighlighted={isHighlighted}
          />
        );
      }
    },
    {
      field: "PVCReceivedFromCrew",
      headerName: "PVC Received\nfrom Crew",
      description: "PVC Received from Crew",
      width: 190,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => {
        const { isEditable, isHighlighted } = getColumnEditability(params.row, "PVCReceivedFromCrew", localEditValues, editedRows);
        return (
          <EditableTextField
            params={params}
            isEditable={isEditable}
            localEditValues={localEditValues}
            editedRows={editedRows}
            onUpdate={handleLocalUpdate}
            field="PVCReceivedFromCrew"
            isDate={true}
            isHighlighted={isHighlighted}
          />
        );
      }
    },
    {
      field: "PVCHandedToSecurity",
      headerName: "PVC Handed\nto Security",
      description: "PVC Handed to Security",
      width: 190,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => {
        const { isEditable, isHighlighted } = getColumnEditability(params.row, "PVCHandedToSecurity", localEditValues, editedRows);
        return (
          <EditableTextField
            params={params}
            isEditable={isEditable}
            localEditValues={localEditValues}
            editedRows={editedRows}
            onUpdate={handleLocalUpdate}
            field="PVCHandedToSecurity"
            isDate={true}
            isHighlighted={isHighlighted}
          />
        );
      }
    },
    {
      field: "PVCReceivedFromBCAS",
      headerName: "PVC Received\nfrom BCAS",
      description: "PVC Received from BCAS",
      width: 190,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => {
        const { isEditable, isHighlighted } = getColumnEditability(params.row, "PVCReceivedFromBCAS", localEditValues, editedRows);
        return (
          <EditableTextField
            params={params}
            isEditable={isEditable}
            localEditValues={localEditValues}
            editedRows={editedRows}
            onUpdate={handleLocalUpdate}
            field="PVCReceivedFromBCAS"
            isDate={true}
            isHighlighted={isHighlighted}
          />
        );
      }
    },
    {
      field: "PVCUpdatedWithBCAS",
      headerName: "PVC Updated\nwith BCAS",
      description: "PVC Updated with BCAS",
      width: 190,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => {
        const { isEditable, isHighlighted } = getColumnEditability(params.row, "PVCUpdatedWithBCAS", localEditValues, editedRows);
        return (
          <EditableTextField
            params={params}
            isEditable={isEditable}
            localEditValues={localEditValues}
            editedRows={editedRows}
            onUpdate={handleLocalUpdate}
            field="PVCUpdatedWithBCAS"
            isDate={true}
            isHighlighted={isHighlighted}
          />
        );
      }
    },
    {
      field: "DocumentsSubmittedToBCAS",
      headerName: "Docs Submitted\nto BCAS",
      description: "Documents Submitted to BCAS",
      width: 190,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => {
        const { isEditable, isHighlighted } = getColumnEditability(params.row, "DocumentsSubmittedToBCAS", localEditValues, editedRows);
        return (
          <EditableTextField
            params={params}
            isEditable={isEditable}
            localEditValues={localEditValues}
            editedRows={editedRows}
            onUpdate={handleLocalUpdate}
            field="DocumentsSubmittedToBCAS"
            isDate={true}
            isHighlighted={isHighlighted}
          />
        );
      }
    },
    {
      field: "DocsHandedToSecurity",
      headerName: "Docs Handed\nto Security",
      description: "Docs Handed to Security",
      width: 190,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => {
        const { isEditable, isHighlighted } = getColumnEditability(params.row, "DocsHandedToSecurity", localEditValues, editedRows);
        return (
          <EditableTextField
            params={params}
            isEditable={isEditable}
            localEditValues={localEditValues}
            editedRows={editedRows}
            onUpdate={handleLocalUpdate}
            field="DocsHandedToSecurity"
            isDate={true}
            isHighlighted={isHighlighted}
          />
        );
      }
    },
    {
      field: "Remarks",
      headerName: "Remarks",
      width: 300,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => (
        <EditableTextField
          params={params}
          isEditable={canEdit(params.row)}
          localEditValues={localEditValues}
          editedRows={editedRows}
          onUpdate={handleLocalUpdate}
          field="Remarks"
          isMultiline={true}
          maxChars={200}
          isHighlighted={canEdit(params.row)}
        />
      )
    },
    {
      field: "Actions",
      headerName: "Actions",
      width: 100,
      headerAlign: "center",
      align: "center",
      renderCell: (params) =>
        canEdit(params.row) ? (
          <Button
            variant="contained"
            color="primary"
            onClick={() => handleSave(params.row)}
            size="small"
            sx={{
              fontSize: "12px",
              padding: "4px 8px",
              backgroundColor: "#0097A7",
              "&:hover": {
                backgroundColor: "#00838F"
              }
            }}
          >
            Save
          </Button>
        ) : null
    }
  ], [canEdit, editedRows, localEditValues, handleLocalUpdate, handleSave, getColumnEditability]);

  if (status === "loading") {
    return <SkeletonLoader columns={columns} rowsNum={10} />;
  }

  return (
    <Box sx={{
      background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
      borderRadius: "8px",
      boxShadow: 1,
      padding: 2
    }}>
      <Box display="flex" alignItems="center" marginBottom={2}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: "bold",
            color: "#FF6600",
            marginRight: 2,
            fontFamily: "Montserrat"
          }}
        >
          PVC Details
        </Typography>
        <Box sx={{
          flexGrow: 1,
          height: 3,
          background: "linear-gradient(to right, #FF6600, transparent)"
        }} />
        <Box>
          <ExportToExcel
            apiData={rows}
            columnDefs={columns}
            fileName={`StatMach_AEP_PVC_Details_${currentDate}`}
          />
        </Box>
      </Box>
      <Box >
        <DataGrid
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          disableRowSelectionOnClick
          getRowHeight={() => 80}
          columnBuffer={10}
          rowBuffer={15}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
          }}
          pageSizeOptions={[10, 25, 50]}
          disableColumnMenu
          disableSelectionOnClick
          sx={{
            height: 600,
            width: "100%",
            "& .MuiDataGrid-root": {
              border: "none",
              backgroundColor: "white",
              borderRadius: 2,
            },
            "& .MuiDataGrid-columnHeader": {
              fontWeight: "bold",
              fontFamily: "Montserrat",
              backgroundColor: "#ff6322",
              color: "white"
            },
            "& .MuiDataGrid-columnHeaderTitle": {
              whiteSpace: "normal",
              lineHeight: "1.2",
              textAlign: "center",
              fontWeight: "bold"
            },
            "& .MuiDataGrid-row": {
              minHeight: "80px !important",
              maxHeight: "80px !important",
              "&:nth-of-type(odd)": {
                backgroundColor: "rgba(255, 224, 224, 0.8)"
              },
              "&:nth-of-type(even)": {
                backgroundColor: "rgba(224, 255, 255, 0.8)"
              }
            },
            "& .MuiDataGrid-cell": {
              borderBottom: "1px solid #E0E0E0",
              padding: "8px",
              fontSize: "13px",
              fontFamily: "Montserrat",
              "&:focus": {
                outline: "none"
              }
            },
            "& .MuiDataGrid-columnSeparator": {
              display: "none"
            },
            "& .MuiDataGrid-virtualScroller": {
              scrollbarWidth: "thin",
              "&::-webkit-scrollbar": {
                width: "8px",
                height: "8px"
              },
              "&::-webkit-scrollbar-track": {
                background: "#f1f1f1",
                borderRadius: "4px"
              },
              "&::-webkit-scrollbar-thumb": {
                background: "#888",
                borderRadius: "4px",
                "&:hover": {
                  background: "#555"
                }
              }
            }
          }}
        />
      </Box>
    </Box>
  );
};

export default DocumentPVCTable;