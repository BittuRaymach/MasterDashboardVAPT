import { Box, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export const defaultColumns = [
  {
    field: "ID",
    headerName: "Crew ID",
    width: 100,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "Name",
    headerName: "Crew Name",
    width: 230,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "Base",
    headerName: "Base",
    width: 80,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "Rank",
    headerName: "Rank",
    width: 80,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "CrewType",
    headerName: "Crew Type",
    width: 100,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "CrewStatus",
    headerName: "Crew Status",
    width: 120,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "LegInTrip",
    headerName: "LegIn Trip",
    width: 100,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "DH_Type",
    headerName: "DH Type",
    width: 200,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "DH_Sector",
    headerName: "DH Sector",
    width: 120,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "DH_Discrepancy_Type",
    headerName: "DH Discrepancy Type",
    width: 180,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "MonthYear",
    headerName: "Month Year",
    width: 120,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "DutyDateIst",
    headerName: "Duty Date IST",
    width: 120,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "PrevDuty",
    headerName: "Prev Duty",
    width: 100,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "PrevDutyDesc",
    headerName: "Prev Duty Desc",
    width: 150,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "PrevDutyDate",
    headerName: "Prev Duty Date",
    width: 140,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "NextDuty",
    headerName: "Next Duty",
    width: 110,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "NextDutyDesc",
    headerName: "Next Duty Desc",
    width: 130,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
  {
    field: "NextDutyDate",
    headerName: "Next Duty Date",
    width: 130,
    renderCell: (params) => (
      <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
        {params.value || 'N/A'}
      </Box>
    ),
  },
];

const ReportListTable2 = ({ data, loading, sortModel, onSortModelChange }) => {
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
        height: "500px",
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
        rowsPerPageOptions={[10, 25, 50, 100]}
        rowHeight={30}
        autoPageSize={false}
        disableSelectionOnClick
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        // getRowId={(row) => row["ID"]}
        loading={loading}
        pageSize={10}
        getRowId={(row) => row.uniqueId}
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

export default ReportListTable2;