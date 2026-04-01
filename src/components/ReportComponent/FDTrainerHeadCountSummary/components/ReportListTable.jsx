import { Box, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export const defaultColumns = [
  { 
    field: "Base", 
    headerName: "Base", 
    width: 120,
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
    field: "Rank", 
    headerName: "Rank", 
    width: 120,
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Trainer Type", 
    headerName: "Trainer Type", 
    width: 120,
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || 'N/A'}
      </div>
    )
  },
  { 
    field: "Head Count", 
    headerName: "Head Count", 
    width: 120,
    type: 'number',
    renderCell: (params) => (
      <div style={{ fontFamily: 'Montserrat' }}>
        {params.value || '0'}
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

  // Add index as id to each row
  const rowsWithId = data.map((row, index) => ({
    ...row,
    id: index
  }));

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
        rows={rowsWithId}
        columns={defaultColumns}
        pageSize={10}
        rowsPerPageOptions={[10, 25, 50, 100]}
        disableSelectionOnClick
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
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