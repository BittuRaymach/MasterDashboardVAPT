import { Box, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export const defaultColumns = [
  { 
    field: "Crew ID", 
    headerName: "Crew ID", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Crew Name", 
    headerName: "Crew Name", 
    width: 180,
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Rank", 
    headerName: "Rank", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "FleetType", 
    headerName: "Fleet Type", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Base", 
    headerName: "Base", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Crew Type", 
    headerName: "Crew Type", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Designation", 
    headerName: "Designation", 
    width: 150,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Roster Code", 
    headerName: "Roster Code", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "AEP_Status", 
    headerName: "AEP Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "License_Status", 
    headerName: "License Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "IR_Status", 
    headerName: "IR Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "FATA_Status", 
    headerName: "FATA Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Expat_Medical_Status", 
    headerName: "Expat Medical Status", 
    width: 150,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "FRRO_Status", 
    headerName: "FRRO Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "FRTOL_Status", 
    headerName: "FRTOL Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "RTR_Status", 
    headerName: "RTR Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Medical_Status", 
    headerName: "Medical Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "ELP_Status", 
    headerName: "ELP Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "DGR_Status", 
    headerName: "DGR Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "AVSEC_Status", 
    headerName: "AVSEC Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Drills_Status", 
    headerName: "Drills Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "PPC_Status", 
    headerName: "PPC Status", 
    width: 120,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: params.value?.toLowerCase() === 'valid' ? 'green' : params.value?.toLowerCase() === 'expired' ? 'red' : '#666',
        fontWeight: 'bold'
      }}>
        {params.value || 'N/A'}
      </div>
    )
  }
];

const ReportListTable = ({ 
  data, 
  loading,
  sortModel,
  onSortModelChange
}) => {
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <Box 
        display="flex" 
        flexDirection="column" 
        alignItems="center" 
        justifyContent="center" 
        p={3}
        height="100%"
        sx={{ 
          backgroundColor: '#fff',
          borderRadius: 2,
          boxShadow: 1
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize: 48, color: '#f85a3e', mb: 2 }} />
        <Typography 
          variant="h6" 
          sx={{ 
            fontFamily: 'Montserrat',
            color: '#666',
            textAlign: 'center'
          }}
        >
          No data available. Please select filters and click Apply to fetch data.
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        height: "42vh",
        fontFamily: "Montserrat",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#fff",
        borderRadius: 2,
        overflow: "hidden",
        boxShadow: 1
      }}
    >
      <DataGrid
        rows={data}
        columns={defaultColumns}
        pageSize={10}
        rowsPerPageOptions={[10, 25, 50, 100]}
        disableSelectionOnClick
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        getRowId={(row) => row["Crew ID"]}
        loading={loading}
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
            backgroundColor: "#ff6322",
            color: "white"
          },
          "& .MuiDataGrid-cell": {
            fontFamily: "Montserrat",
            padding: "8px",
            whiteSpace: "normal",
            wordWrap: "break-word"
          }
        }}
      />
    </Box>
  );
};

export default ReportListTable; 