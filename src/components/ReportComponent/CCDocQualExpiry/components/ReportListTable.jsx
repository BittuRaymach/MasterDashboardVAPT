import { Box, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export const defaultColumns = [
  { 
    field: "Crew ID", 
    headerName: "Crew ID", 
    width: 120,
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
    field: "Base", 
    headerName: "Base", 
    width: 100,
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Rank", 
    headerName: "Rank", 
    width: 100,
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Fleet Type", 
    headerName: "Fleet Type", 
    width: 120,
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
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "AEP_Status", 
    headerName: "AEP", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Medical_Status", 
    headerName: "Medical", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "AVSEC_Status", 
    headerName: "AVSEC", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "DGR_Status", 
    headerName: "DGR", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Drills_Status", 
    headerName: "Drills", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "F320_Status", 
    headerName: "F320", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "F737_Status", 
    headerName: "F737", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "ART_Status", 
    headerName: "ART", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "EET320_Status", 
    headerName: "EET320", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "EET737_Status", 
    headerName: "EET737", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "APC_Status", 
    headerName: "APC", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "JTCRM_Status", 
    headerName: "JTCRM", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Recency_Status", 
    headerName: "Recency", 
    width: 120,
    renderCell: (params) => (
      <div style={{ 
        fontFamily: 'Montserrat',
        color: getStatusColor(params.value)
      }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Roster Code", 
    headerName: "Roster Code", 
    width: 120,
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  }
];

// Helper function to determine status color
const getStatusColor = (status) => {
  if (!status) return '#666'; // Gray for null/undefined
  switch (status.toLowerCase()) {
    case 'valid':
      return '#4caf50'; // Green
    case 'expired':
      return '#f44336'; // Red
    case 'not issued':
      return '#ff9800'; // Orange
    default:
      return '#666'; // Default gray
  }
};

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