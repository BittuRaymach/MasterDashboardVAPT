import { Box, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export const defaultColumns = [
  { 
    field: "Date", 
    headerName: "Date", 
    width: 80,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "ID", 
    headerName: "Crew ID", 
    width: 80,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "Name", 
    headerName: "Crew Name", 
    width: 230,
    align: 'left',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "Rank", 
    headerName: "Rank", 
    width: 60,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "Position", 
    headerName: "Position", 
    width: 80,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "DutyType", 
    headerName: "Duty Type", 
    width: 90,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "DutyCode", 
    headerName: "Duty Code", 
    width: 100,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "Origin", 
    headerName: "Origin", 
    width: 80,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "StartTime", 
    headerName: "Start Time", 
    width: 100,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "Destination", 
    headerName: "Destination", 
    width: 100,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "EndTime", 
    headerName: "End Time", 
    width: 100,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "AircraftType", 
    headerName: "Aircraft Type", 
    width: 120,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "TailNumber", 
    headerName: "Tail Number", 
    width: 120,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "BlockTime_Minutes", 
    headerName: "Block Time (Minutes)", 
    width: 150,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "BlockTime(HH:MM)", 
    headerName: "Block Time (HH:MM)", 
    width: 150,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "PIC", 
    headerName: "PIC", 
    width: 400,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'left', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    )
  },
  { 
    field: "CoPilot", 
    headerName: "Co-Pilot", 
    width: 400,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'left', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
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

  // Ensure unique row IDs by combining ID with an index or other fields if necessary
  const processedData = data.map((row, index) => ({
    ...row,
    uniqueId: row.ID && !data.some((otherRow, otherIndex) => otherRow.ID === row.ID && otherIndex < index)
      ? row.ID
      : `${row.ID || 'row'}-${index}-${row.Date || ''}-${row.Name || ''}`
  }));

  return (
    <Box
      sx={{
        width: "100%",
        height: "700px",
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
        rows={processedData}
        columns={defaultColumns}
        pageSize={10}
        rowsPerPageOptions={[10, 25, 50, 100]}
        disableSelectionOnClick
        rowHeight={30}  
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        getRowId={(row) => row.uniqueId}
        loading={loading}
        sx={{
          "& .MuiDataGrid-row:nth-of-type(odd)": {
            backgroundColor: "rgba(255, 224, 224, 0.8)",
            fontFamily: "Montserrat",
            fontWeight: "medium",
            fontSize: "0.7rem"
          },
          "& .MuiDataGrid-row:nth-of-type(even)": {
            backgroundColor: "rgba(224, 255, 255, 0.8)",
            fontFamily: "Montserrat",
            fontWeight: "medium",
            fontSize: "0.7rem"
          },
          "& .MuiDataGrid-columnHeader": {
            fontWeight: "bold",
            fontFamily: "Montserrat",
            backgroundColor: "#ff6322",
            color: "white",
            justifyContent: "center",
            fontSize: "0.8rem"
          },
          "& .MuiDataGrid-cell": {
            fontFamily: "Montserrat",
            padding: "1px",
            whiteSpace: "normal",
            wordWrap: "break-word",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
          }
        }}
      />
    </Box>
  );
};

export default ReportListTable;