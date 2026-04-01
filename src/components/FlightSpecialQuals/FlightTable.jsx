import { useCallback, useMemo, useState } from 'react';
import styled from '@emotion/styled';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TableSortLabel,
  Button,
  CircularProgress,
} from '@mui/material';
import { Calendar, PlaneTakeoff, CheckCircle, XCircle, Download } from 'lucide-react';
import * as XLSX from 'xlsx-js-style';

// Base styled components without custom props
const QualificationTableCell = styled(TableCell)(() => ({
  backgroundColor: 'transparent',
  fontWeight: 'bold',
  textAlign: 'center',
  padding: '6px 4px',
  minWidth: '60px',
  fontSize: '0.7rem',
  fontFamily: 'Montserrat',
  borderLeft: '1px solid #000000',
  borderRight: '1px solid #000000',
  borderBottom: '1px solid #000000',
}));

// Enhanced Styled TableCell for regular columns
const RegularTableCell = styled(TableCell)(() => ({
  padding: '6px 4px',
  fontSize: '0.7rem',
  fontFamily: 'Montserrat',
  borderRight: '1px solid #000000',
  borderBottom: '1px solid #000000',
}));

// Enhanced Styled TableCell for aircraft and fleet columns (reduced width)
const SmallTableCell = styled(TableCell)(() => ({
  padding: '6px 4px',
  fontSize: '0.7rem',
  fontFamily: 'Montserrat',
  borderRight: '1px solid #000000',
  borderBottom: '1px solid #000000',
  width: '50px',
  minWidth: '50px',
}));

// Enhanced Styled TableCell for takeoff and landing columns (reduced width)
const LargeTableCell = styled(TableCell)(() => ({
  padding: '6px 4px',
  fontSize: '0.7rem',
  fontFamily: 'Montserrat',
  borderRight: '1px solid #000000',
  borderBottom: '1px solid #000000',
  width: '110px',
  minWidth: '100px',
}));

// Remove animation from table container
const TableContainerStyled = styled(TableContainer)(() => ({
  boxShadow: 2,
  borderRadius: 2,
  maxWidth: '100%',
  overflowX: 'hidden',
  maxHeight: '600px',
  overflowY: 'auto',
  border: '1px solid #000000',
}));

// Remove animation from card
const CardStyled = styled(Card)(() => ({
  boxShadow: 4,
  borderRadius: 3,
  marginBottom: '24px',
}));

// Simplify animation for table row - use sx for dynamic styling
const TableRowStyled = styled(TableRow)(() => ({
  '&:hover': {
    backgroundColor: '#f0f9ff',
    cursor: 'pointer',
  },
  transition: 'all 0.1s ease',
}));

// Function to extract qualifications
const getQualifications = (qualificationString) => {
  if (
    !qualificationString ||
    qualificationString.trim() === '-' ||
    qualificationString.trim() === ' - '
  )
    return [];
  return qualificationString.split(',').map((q) => q.trim());
};

// Function to export data to Excel with updated column structure
const exportToExcel = async (sortedFlightData) => {
  // Create a new workbook
  const workbook = XLSX.utils.book_new();

  // Create headers array with new column structure
  const headers = [
    'Flight No',
    'Aircraft Type',
    'Fleet',
    'Flight Date',
    'Sector',
    'Tail No',
    'Departure Time',
    'Arrival Time',
    'PIC', // New column
    'CoPilot', // New column
    'Safety', // New column
    'PIC Qualification',
    '', // Placeholder for merge
    '', // Placeholder for merge
    'Co-Pilot Qualification',
    '', // Placeholder for merge
    '', // Placeholder for merge
    'Safety Qualification',
    '', // Placeholder for merge
    '', // Placeholder for merge
    'TakeOff Airfield',
    'Landing Airfield',
  ];

  // Create subheaders for qualification columns
  const subHeaders = [
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    'LVTO',
    'CAT SIM',
    'CAT III',
    'LVTO',
    'CAT SIM',
    'CAT III',
    'LVTO',
    'CAT SIM',
    'CAT III',
    '',
    '',
  ];

  // Prepare data for Excel
  const excelData = sortedFlightData.map((flight) => {
    const picQualifications = getQualifications(flight.PICQualification);
    const copilotQualifications = getQualifications(flight.CoPilotQualification);
    const safetyQualifications = getQualifications(flight.SafetyQualification);

    return [
      flight.FlightNo,
      flight.AircraftType,
      flight.Fleet,
      flight.FlightDate,
      `${flight.DepartureIATA}-${flight.ArrivalIATA}`,
      flight.TailNo,
      flight.DepartureTime?.split(' ')[1] || '',
      flight.ArrivalTime?.split(' ')[1] || '',
      flight.PIC || '', // New column
      flight.CoPilot || '', // New column
      flight.Safety || '', // New column
      picQualifications.includes('LVTO') ? 'Yes' : 'No',
      picQualifications.includes('CAT SIM') ? 'Yes' : 'No',
      picQualifications.includes('CAT III') ? 'Yes' : 'No',
      copilotQualifications.includes('LVTO') ? 'Yes' : 'No',
      copilotQualifications.includes('CAT SIM') ? 'Yes' : 'No',
      copilotQualifications.includes('CAT III') ? 'Yes' : 'No',
      safetyQualifications.includes('LVTO') ? 'Yes' : 'No',
      safetyQualifications.includes('CAT SIM') ? 'Yes' : 'No',
      safetyQualifications.includes('CAT III') ? 'Yes' : 'No',
      flight.TakeOffAirfield,
      flight.LandingAirfield,
    ];
  });

  // Create worksheet with headers and data
  const worksheet = XLSX.utils.aoa_to_sheet([headers, subHeaders, ...excelData]);

  // Define cell merges - matching frontend table structure
  worksheet['!merges'] = [
    // Merge "PIC Qualification" cells (L1:N1)
    { s: { r: 0, c: 11 }, e: { r: 0, c: 13 } },
    // Merge "Co-Pilot Qualification" cells (O1:Q1)
    { s: { r: 0, c: 14 }, e: { r: 0, c: 16 } },
    // Merge "Safety Qualification" cells (R1:T1)
    { s: { r: 0, c: 17 }, e: { r: 0, c: 19 } },
  ];

  // Apply styling to the worksheet
  const range = XLSX.utils.decode_range(worksheet['!ref']);

  // Style header row (first row) - 9px font, bold, centered
  for (let C = range.s.c; C <= range.e.c; ++C) {
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: C });
    if (!worksheet[cellAddress]) continue;
    worksheet[cellAddress].s = {
      font: { bold: true, sz: 9, name: 'Arial' }, // 9px font, bold
      fill: { fgColor: { rgb: 'E2E8F0' } },
      alignment: { horizontal: 'center', vertical: 'center' }, // Center aligned
      border: {
        top: { style: 'thin', color: { rgb: '000000' } },
        bottom: { style: 'thin', color: { rgb: '000000' } },
        left: { style: 'thin', color: { rgb: '000000' } },
        right: { style: 'thin', color: { rgb: '000000' } },
      },
    };
  }

  // Style subheader row (second row) - 9px font, bold, centered
  for (let C = range.s.c; C <= range.e.c; ++C) {
    const cellAddress = XLSX.utils.encode_cell({ r: 1, c: C });
    if (!worksheet[cellAddress]) continue;
    if (C >= 11 && C <= 19) {
      // Qualification subheaders
      worksheet[cellAddress].s = {
        font: { bold: true, sz: 9, name: 'Arial' }, // 9px font, bold
        fill: { fgColor: { rgb: 'E2E8F0' } },
        alignment: { horizontal: 'center', vertical: 'center' }, // Center aligned
        border: {
          top: { style: 'thin', color: { rgb: '000000' } },
          bottom: { style: 'thin', color: { rgb: '000000' } },
          left: { style: 'thin', color: { rgb: '000000' } },
          right: { style: 'thin', color: { rgb: '000000' } },
        },
      };
    } else {
      // Empty cells for other columns
      worksheet[cellAddress].s = {
        fill: { fgColor: { rgb: 'E2E8F0' } },
        border: {
          top: { style: 'thin', color: { rgb: '000000' } },
          bottom: { style: 'thin', color: { rgb: '000000' } },
          left: { style: 'thin', color: { rgb: '000000' } },
          right: { style: 'thin', color: { rgb: '000000' } },
        },
      };
    }
  }

  // Style data rows - 9px font, centered
  for (let R = range.s.r + 2; R <= range.e.r; ++R) {
    const flightIndex = R - 2;
    const isLegal = sortedFlightData[flightIndex].Legality === 1;
    const rowBgColor = isLegal ? 'D1FAE5' : 'FEE2E2'; // Light green for legal, light red for illegal
    const rowBorderColor = isLegal ? '10B981' : 'EF4444'; // Green for legal, red for illegal

    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
      if (!worksheet[cellAddress]) continue;

      // Check if this is a qualification column
      const isQualificationColumn = C >= 11 && C <= 19;
      const isAirfieldColumn = C === 20 || C === 21;
      const cellValue = worksheet[cellAddress].v;

      // Base styling for all cells - FULL ROW COLORING
      const baseStyle = {
        font: { sz: 9, name: 'Arial' }, // 9px font
        alignment: { horizontal: 'center', vertical: 'center' }, // Center aligned and justified
        border: {
          top: { style: 'thin', color: { rgb: '000000' } },
          bottom: { style: 'thin', color: { rgb: '000000' } },
          left: { style: 'thin', color: { rgb: '000000' } },
          right: { style: 'thin', color: { rgb: '000000' } },
        },
        fill: { fgColor: { rgb: rowBgColor } }, // Apply row background to ALL cells
      };

      // Apply row-specific styling
      if (C === 0) {
        // First column - add left border color
        baseStyle.border.left = {
          style: 'thin',
          color: { rgb: rowBorderColor },
        };
      } else if (C === range.e.c) {
        // Last column - add right border color
        baseStyle.border.right = {
          style: 'thin',
          color: { rgb: rowBorderColor },
        };
      }

      if (isQualificationColumn) {
        // Qualification columns - special styling
        baseStyle.font.bold = true;
        if (cellValue === 'Yes') {
          baseStyle.font.color = { rgb: isLegal ? '065F46' : '991B1B' };
        } else {
          baseStyle.font.color = { rgb: '6B7280' };
        }
      } else if (isAirfieldColumn) {
        // TakeOff Airfield and Landing Airfield columns
        baseStyle.font.bold = true;
        baseStyle.font.color = { rgb: isLegal ? '065F46' : '991B1B' };
      } else {
        // Regular columns - standard text color
        baseStyle.font.color = { rgb: '000000' };
      }

      worksheet[cellAddress].s = baseStyle;
    }
  }

  // Set column widths to match frontend
  const colWidths = [
    { wch: 7 }, // Flight No
    { wch: 10 }, // Aircraft Type
    { wch: 4 }, // Fleet - reduced
    { wch: 10 }, // Flight Date
    { wch: 8 }, // Sector
    { wch: 6 }, // Tail No
    { wch: 10 }, // Departure Time
    { wch: 10 }, // Arrival Time0
    { wch: 33 }, // PIC
    { wch: 33 }, // CoPilot
    { wch: 33 }, // Safety
    { wch: 6 }, // PIC CAT SIM
    { wch: 5 }, // PIC CAT III
    { wch: 5 }, // PIC LVTO
    { wch: 5 }, // Co-Pilot LVTO
    { wch: 6 }, // Co-Pilot CAT SIM
    { wch: 5 }, // Co-Pilot CAT III
    { wch: 5 }, // Safety LVTO
    { wch: 6 }, // Safety CAT SIM
    { wch: 5 }, // Safety CAT III
    { wch: 15 }, // TakeOff Airfield
    { wch: 15 }, // Landing Airfield
  ];

  worksheet['!cols'] = colWidths;

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Flights');

  // Generate timestamp for filename
  const now = new Date();
  const timestamp = now.toISOString().replace(/:/g, '-').split('.')[0];
  const filename = `CAT-Ops-Monitor_${timestamp}.xlsx`;

  // Generate Excel file and download it
  XLSX.writeFile(workbook, filename);
};

const FlightTable = ({ sortedFlightData, handleRowClick, handleSort, sortConfig }) => {
  // Add state for loading indicator
  const [isExporting, setIsExporting] = useState(false);

  // Count legal and illegal flights
  const legalCount = useMemo(
    () => sortedFlightData.filter((flight) => flight.Legality === 1).length,
    [sortedFlightData],
  );
  const illegalCount = useMemo(
    () => sortedFlightData.filter((flight) => flight.Legality === 0).length,
    [sortedFlightData],
  );

  // Handler for export button with loading state
  const handleExport = useCallback(async () => {
    setIsExporting(true);
    try {
      await exportToExcel(sortedFlightData);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  }, [sortedFlightData]);

  return (
    <CardStyled>
      <CardContent sx={{ p: 2 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 2,
            justifyContent: 'space-between',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Calendar size={20} style={{ marginRight: 10, color: '#3b82f6' }} />
            <Typography
              variant="h6"
              fontWeight="bold"
              color="#1f2937"
              fontSize="0.9rem"
              fontFamily="Montserrat"
            >
              Flight with Vacant Complement
            </Typography>
            <Chip
              label={`${sortedFlightData.length} Flights`}
              size="small"
              sx={{
                ml: 2,
                backgroundColor: '#dbeafe',
                color: '#1e40af',
                fontWeight: '600',
                fontSize: '0.7rem',
                height: '24px',
                fontFamily: 'Montserrat',
              }}
            />
            <Chip
              icon={<CheckCircle size={14} />}
              label={`${legalCount} Valid`}
              size="small"
              sx={{
                ml: 1,
                backgroundColor: '#d1fae5',
                color: '#065f46',
                fontWeight: '600',
                fontSize: '0.7rem',
                height: '24px',
                fontFamily: 'Montserrat',
              }}
            />
            <Chip
              icon={<XCircle size={14} />}
              label={`${illegalCount} Invalid`}
              size="small"
              sx={{
                ml: 1,
                backgroundColor: '#fee2e2',
                color: '#991b1b',
                fontWeight: '600',
                fontSize: '0.7rem',
                height: '24px',
                fontFamily: 'Montserrat',
              }}
            />
          </Box>
          <Button
            variant="contained"
            startIcon={
              isExporting ? <CircularProgress size={16} color="inherit" /> : <Download size={16} />
            }
            onClick={handleExport}
            disabled={isExporting}
            sx={{
              backgroundColor: '#3b82f6',
              color: 'white',
              fontWeight: '600',
              fontSize: '0.7rem',
              height: '32px',
              fontFamily: 'Montserrat',
              '&:hover': {
                backgroundColor: '#2563eb',
              },
              '&.Mui-disabled': {
                backgroundColor: '#9ca3af',
                color: 'white',
              },
            }}
          >
            {isExporting ? 'Exporting...' : 'Export to Excel'}
          </Button>
        </Box>
        <TableContainerStyled component={Paper}>
          <Table sx={{ minWidth: '100%', tableLayout: 'fixed' }} size="small">
            <TableHead
              sx={{
                backgroundColor: '#e2e8f0',
                position: 'sticky',
                top: 0,
                zIndex: 2,
              }}
            >
              <TableRow
                sx={{
                  position: 'sticky',
                  top: 0,
                  zIndex: 2,
                  backgroundColor: '#e2e8f0',
                }}
              >
                <SmallTableCell>
                  <TableSortLabel
                    hideSortIcon // Added this prop
                    active={sortConfig.key === 'FlightNo'}
                    direction={sortConfig.key === 'FlightNo' ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort('FlightNo')}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                      fontFamily: 'Montserrat',
                    }}
                  >
                    Flight No
                  </TableSortLabel>
                </SmallTableCell>
                <SmallTableCell>
                  <TableSortLabel
                    hideSortIcon // Added this prop
                    active={sortConfig.key === 'AircraftType'}
                    direction={sortConfig.key === 'AircraftType' ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort('AircraftType')}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                      fontFamily: 'Montserrat',
                    }}
                  >
                    Aircraft Type
                  </TableSortLabel>
                </SmallTableCell>
                <SmallTableCell>
                  <TableSortLabel
                    hideSortIcon // Added this prop
                    active={sortConfig.key === 'Fleet'}
                    direction={sortConfig.key === 'Fleet' ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort('Fleet')}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                      fontFamily: 'Montserrat',
                    }}
                  >
                    Fleet
                  </TableSortLabel>
                </SmallTableCell>
                <RegularTableCell>
                  <TableSortLabel
                    hideSortIcon // Added this prop
                    active={sortConfig.key === 'sortDate'}
                    direction={sortConfig.key === 'sortDate' ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort('sortDate')}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                      fontFamily: 'Montserrat',
                    }}
                  >
                    Flight Date
                  </TableSortLabel>
                </RegularTableCell>
                <RegularTableCell>
                  <TableSortLabel
                    hideSortIcon // Added this prop
                    active={sortConfig.key === 'Sector'}
                    direction={sortConfig.key === 'Sector' ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort('Sector')}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                      fontFamily: 'Montserrat',
                    }}
                  >
                    Sector
                  </TableSortLabel>
                </RegularTableCell>
                <SmallTableCell>
                  <TableSortLabel
                    hideSortIcon // Added this prop
                    active={sortConfig.key === 'TailNo'}
                    direction={sortConfig.key === 'TailNo' ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort('TailNo')}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                      fontFamily: 'Montserrat',
                    }}
                  >
                    Tail No
                  </TableSortLabel>
                </SmallTableCell>
                <RegularTableCell>
                  <TableSortLabel
                    hideSortIcon // Added this prop
                    active={sortConfig.key === 'DepartureTime'}
                    direction={sortConfig.key === 'DepartureTime' ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort('DepartureTime')}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                      fontFamily: 'Montserrat',
                    }}
                  >
                    Departure Time
                  </TableSortLabel>
                </RegularTableCell>
                <RegularTableCell>
                  <TableSortLabel
                    hideSortIcon // Added this prop
                    active={sortConfig.key === 'ArrivalTime'}
                    direction={sortConfig.key === 'ArrivalTime' ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort('ArrivalTime')}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                      fontFamily: 'Montserrat',
                    }}
                  >
                    Arrival Time
                  </TableSortLabel>
                </RegularTableCell>
                {/* New columns */}
                <LargeTableCell
                  sx={{
                    fontWeight: 'bold',
                    backgroundColor: '#e2e8f0',
                    py: 1,
                    px: 1,
                    fontSize: '0.7rem',
                    fontFamily: 'Montserrat',
                    borderLeft: '1px solid #000000',
                    borderRight: '1px solid #000000',
                    borderBottom: '1px solid #000000',
                  }}
                >
                  PIC
                </LargeTableCell>
                <LargeTableCell
                  sx={{
                    fontWeight: 'bold',
                    backgroundColor: '#e2e8f0',
                    py: 1,
                    px: 1,
                    fontSize: '0.7rem',
                    fontFamily: 'Montserrat',
                    borderLeft: '1px solid #000000',
                    borderRight: '1px solid #000000',
                    borderBottom: '1px solid #000000',
                  }}
                >
                  CoPilot
                </LargeTableCell>
                <LargeTableCell
                  sx={{
                    fontWeight: 'bold',
                    backgroundColor: '#e2e8f0',
                    py: 1,
                    px: 1,
                    fontSize: '0.7rem',
                    fontFamily: 'Montserrat',
                    borderLeft: '1px solid #000000',
                    borderRight: '1px solid #000000',
                    borderBottom: '1px solid #000000',
                  }}
                >
                  Safety
                </LargeTableCell>
                {/* End new columns */}
                <TableCell
                  colSpan={3}
                  align="center"
                  sx={{
                    fontWeight: 'bold',
                    backgroundColor: '#e2e8f0',
                    py: 1,
                    px: 1,
                    fontSize: '0.7rem',
                    fontFamily: 'Montserrat',
                    borderLeft: '1px solid #000000',
                    borderRight: '1px solid #000000',
                    borderBottom: '1px solid #000000',
                  }}
                >
                  PIC Qualification
                </TableCell>
                <TableCell
                  colSpan={3}
                  align="center"
                  sx={{
                    fontWeight: 'bold',
                    backgroundColor: '#e2e8f0',
                    py: 1,
                    px: 1,
                    fontSize: '0.7rem',
                    fontFamily: 'Montserrat',
                    borderLeft: '1px solid #000000',
                    borderRight: '1px solid #000000',
                    borderBottom: '1px solid #000000',
                  }}
                >
                  Co-Pilot Qualification
                </TableCell>
                <TableCell
                  colSpan={3}
                  align="center"
                  sx={{
                    fontWeight: 'bold',
                    backgroundColor: '#e2e8f0',
                    py: 1,
                    px: 1,
                    fontSize: '0.7rem',
                    fontFamily: 'Montserrat',
                    borderLeft: '1px solid #000000',
                    borderRight: '1px solid #000000',
                    borderBottom: '1px solid #000000',
                  }}
                >
                  Safety Qualification
                </TableCell>
                <RegularTableCell>
                  <TableSortLabel
                    hideSortIcon // Added this prop
                    active={sortConfig.key === 'TakeOffAirfield'}
                    direction={sortConfig.key === 'TakeOffAirfield' ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort('TakeOffAirfield')}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                      fontFamily: 'Montserrat',
                    }}
                  >
                    TakeOff Airfield
                  </TableSortLabel>
                </RegularTableCell>
                <RegularTableCell>
                  <TableSortLabel
                    hideSortIcon // Added this prop
                    active={sortConfig.key === 'LandingAirfield'}
                    direction={sortConfig.key === 'LandingAirfield' ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort('LandingAirfield')}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                      fontFamily: 'Montserrat',
                    }}
                  >
                    Landing Airfield
                  </TableSortLabel>
                </RegularTableCell>
              </TableRow>
              <TableRow
                sx={{
                  position: 'sticky',
                  top: '61px',
                  zIndex: 2,
                  backgroundColor: '#e2e8f0',
                }}
              >
                <TableCell
                  colSpan={8}
                  sx={{
                    py: 0.5,
                    px: 0.5,
                    fontSize: '0.65rem',
                    fontFamily: 'Montserrat',
                    borderBottom: '1px solid #000000',
                  }}
                ></TableCell>
                {/* Empty cells for new columns */}
                <TableCell
                  sx={{
                    py: 0.5,
                    px: 0.5,
                    fontSize: '0.65rem',
                    fontFamily: 'Montserrat',
                    borderBottom: '1px solid #000000',
                  }}
                ></TableCell>
                <TableCell
                  sx={{
                    py: 0.5,
                    px: 0.5,
                    fontSize: '0.65rem',
                    fontFamily: 'Montserrat',
                    borderBottom: '1px solid #000000',
                  }}
                ></TableCell>
                <TableCell
                  sx={{
                    py: 0.5,
                    px: 0.5,
                    fontSize: '0.65rem',
                    fontFamily: 'Montserrat',
                    borderBottom: '1px solid #000000',
                  }}
                ></TableCell>
                {/* End empty cells for new columns */}
                <QualificationTableCell>LVTO</QualificationTableCell>
                <QualificationTableCell>CAT SIM</QualificationTableCell>
                <QualificationTableCell>CAT III</QualificationTableCell>
                <QualificationTableCell>LVTO</QualificationTableCell>
                <QualificationTableCell>CAT SIM</QualificationTableCell>
                <QualificationTableCell>CAT III</QualificationTableCell>
                <QualificationTableCell>LVTO</QualificationTableCell>
                <QualificationTableCell>CAT SIM</QualificationTableCell>
                <QualificationTableCell>CAT III</QualificationTableCell>
                <TableCell
                  colSpan={2}
                  sx={{
                    py: 0.5,
                    px: 0.5,
                    fontSize: '0.65rem',
                    fontFamily: 'Montserrat',
                    borderBottom: '1px solid #000000',
                  }}
                ></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedFlightData.map((flight, index) => {
                const picQualifications = getQualifications(flight.PICQualification);
                const copilotQualifications = getQualifications(flight.CoPilotQualification);
                const safetyQualifications = getQualifications(flight.SafetyQualification);
                const isLegal = flight.Legality === 1;
                const rowBgColor = isLegal ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)';
                const rowBorderColor = isLegal ? '#10b981' : '#ef4444';
                const textColor = isLegal ? '#065f46' : '#991b1b';

                return (
                  <TableRowStyled
                    key={index}
                    onClick={() => handleRowClick(flight)}
                    sx={{
                      backgroundColor: rowBgColor,
                      borderLeft: `2px solid ${rowBorderColor}`,
                      borderRight: `2px solid ${rowBorderColor}`,
                      '&:hover': {
                        backgroundColor: isLegal
                          ? 'rgba(16, 185, 129, 0.2)'
                          : 'rgba(239, 68, 68, 0.2)',
                      },
                    }}
                  >
                    <SmallTableCell>
                      <Typography
                        variant="body2"
                        fontWeight="bold"
                        color="primary"
                        fontSize="0.7rem"
                        fontFamily="Montserrat"
                      >
                        {flight.FlightNo}
                      </Typography>
                    </SmallTableCell>
                    <SmallTableCell>
                      <Typography
                        variant="body2"
                        fontWeight="500"
                        fontSize="0.7rem"
                        fontFamily="Montserrat"
                      >
                        {flight.AircraftType}
                      </Typography>
                    </SmallTableCell>
                    <SmallTableCell>{flight.Fleet}</SmallTableCell>
                    <RegularTableCell>
                      <Typography
                        variant="body2"
                        fontWeight="500"
                        fontSize="0.7rem"
                        fontFamily="Montserrat"
                      >
                        {flight.FlightDate}
                      </Typography>
                    </RegularTableCell>
                    <RegularTableCell>
                      <Typography
                        variant="body2"
                        fontWeight="600"
                        fontSize="0.7rem"
                        fontFamily="Montserrat"
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5,
                        }}
                      >
                        {' '}
                        <>
                          {flight.DepartureIATA}
                          <PlaneTakeoff size={13} color="#e31837" /> {flight.ArrivalIATA}
                        </>
                      </Typography>
                    </RegularTableCell>
                    <RegularTableCell>
                      <Typography
                        variant="body2"
                        fontWeight="bold"
                        color="primary"
                        fontSize="0.7rem"
                        fontFamily="Montserrat"
                      >
                        {flight.TailNo}
                      </Typography>
                    </RegularTableCell>
                    <RegularTableCell>
                      <Typography
                        variant="body2"
                        fontWeight="500"
                        fontSize="0.7rem"
                        fontFamily="Montserrat"
                      >
                        {flight.DepartureTime?.split(' ')[1] || ''}
                      </Typography>
                    </RegularTableCell>
                    <RegularTableCell>
                      <Typography
                        variant="body2"
                        fontWeight="500"
                        fontSize="0.7rem"
                        fontFamily="Montserrat"
                      >
                        {flight.ArrivalTime?.split(' ')[1] || ''}
                      </Typography>
                    </RegularTableCell>
                    {/* New columns */}
                    <RegularTableCell sx={{ textAlign: 'center' }}>
                      <Typography
                        variant="body2"
                        fontWeight="bold"
                        fontSize="0.7rem"
                        fontFamily="Montserrat"
                        sx={{ color: textColor }}
                      >
                        {flight.PIC}
                      </Typography>
                    </RegularTableCell>
                    <RegularTableCell sx={{ textAlign: 'center' }}>
                      <Typography
                        variant="body2"
                        fontWeight="bold"
                        fontSize="0.7rem"
                        fontFamily="Montserrat"
                        sx={{ color: textColor }}
                      >
                        {flight.CoPilot}
                      </Typography>
                    </RegularTableCell>
                    <RegularTableCell sx={{ textAlign: 'center' }}>
                      <Typography
                        variant="body2"
                        fontWeight="bold"
                        fontSize="0.7rem"
                        fontFamily="Montserrat"
                        sx={{ color: textColor }}
                      >
                        {flight.Safety}
                      </Typography>
                    </RegularTableCell>
                    {/* End new columns */}
                    <QualificationTableCell sx={{ backgroundColor: rowBgColor }}>
                      <Chip
                        label={picQualifications.includes('LVTO') ? 'Yes' : 'No'}
                        size="small"
                        sx={{
                          backgroundColor: picQualifications.includes('LVTO')
                            ? rowBgColor
                            : '#f3f4f6',
                          color: picQualifications.includes('LVTO') ? textColor : '#6b7280',
                          fontWeight: 'bold',
                          borderRadius: 2,
                          fontSize: '0.6rem',
                          height: '20px',
                          fontFamily: 'Montserrat',
                        }}
                      />
                    </QualificationTableCell>
                    <QualificationTableCell sx={{ backgroundColor: rowBgColor }}>
                      <Chip
                        label={picQualifications.includes('CAT SIM') ? 'Yes' : 'No'}
                        size="small"
                        sx={{
                          backgroundColor: picQualifications.includes('CAT SIM')
                            ? rowBgColor
                            : '#f3f4f6',
                          color: picQualifications.includes('CAT SIM') ? textColor : '#6b7280',
                          fontWeight: 'bold',
                          borderRadius: 2,
                          fontSize: '0.6rem',
                          height: '20px',
                          fontFamily: 'Montserrat',
                        }}
                      />
                    </QualificationTableCell>
                    <QualificationTableCell sx={{ backgroundColor: rowBgColor }}>
                      <Chip
                        label={picQualifications.includes('CAT III') ? 'Yes' : 'No'}
                        size="small"
                        sx={{
                          backgroundColor: picQualifications.includes('CAT III')
                            ? rowBgColor
                            : '#f3f4f6',
                          color: picQualifications.includes('CAT III') ? textColor : '#6b7280',
                          fontWeight: 'bold',
                          borderRadius: 2,
                          fontSize: '0.6rem',
                          height: '20px',
                          fontFamily: 'Montserrat',
                        }}
                      />
                    </QualificationTableCell>
                    <QualificationTableCell sx={{ backgroundColor: rowBgColor }}>
                      <Chip
                        label={copilotQualifications.includes('LVTO') ? 'Yes' : 'No'}
                        size="small"
                        sx={{
                          backgroundColor: copilotQualifications.includes('LVTO')
                            ? rowBgColor
                            : '#f3f4f6',
                          color: copilotQualifications.includes('LVTO') ? textColor : '#6b7280',
                          fontWeight: 'bold',
                          borderRadius: 2,
                          fontSize: '0.6rem',
                          height: '20px',
                          fontFamily: 'Montserrat',
                        }}
                      />
                    </QualificationTableCell>
                    <QualificationTableCell sx={{ backgroundColor: rowBgColor }}>
                      <Chip
                        label={copilotQualifications.includes('CAT SIM') ? 'Yes' : 'No'}
                        size="small"
                        sx={{
                          backgroundColor: copilotQualifications.includes('CAT SIM')
                            ? rowBgColor
                            : '#f3f4f6',
                          color: copilotQualifications.includes('CAT SIM') ? textColor : '#6b7280',
                          fontWeight: 'bold',
                          borderRadius: 2,
                          fontSize: '0.6rem',
                          height: '20px',
                          fontFamily: 'Montserrat',
                        }}
                      />
                    </QualificationTableCell>
                    <QualificationTableCell sx={{ backgroundColor: rowBgColor }}>
                      <Chip
                        label={copilotQualifications.includes('CAT III') ? 'Yes' : 'No'}
                        size="small"
                        sx={{
                          backgroundColor: copilotQualifications.includes('CAT III')
                            ? rowBgColor
                            : '#f3f4f6',
                          color: copilotQualifications.includes('CAT III') ? textColor : '#6b7280',
                          fontWeight: 'bold',
                          borderRadius: 2,
                          fontSize: '0.6rem',
                          height: '20px',
                          fontFamily: 'Montserrat',
                        }}
                      />
                    </QualificationTableCell>
                    {/* New Safety Qualification columns */}
                    <QualificationTableCell sx={{ backgroundColor: rowBgColor }}>
                      <Chip
                        label={safetyQualifications.includes('LVTO') ? 'Yes' : 'No'}
                        size="small"
                        sx={{
                          backgroundColor: safetyQualifications.includes('LVTO')
                            ? rowBgColor
                            : '#f3f4f6',
                          color: safetyQualifications.includes('LVTO') ? textColor : '#6b7280',
                          fontWeight: 'bold',
                          borderRadius: 2,
                          fontSize: '0.6rem',
                          height: '20px',
                          fontFamily: 'Montserrat',
                        }}
                      />
                    </QualificationTableCell>
                    <QualificationTableCell sx={{ backgroundColor: rowBgColor }}>
                      <Chip
                        label={safetyQualifications.includes('CAT SIM') ? 'Yes' : 'No'}
                        size="small"
                        sx={{
                          backgroundColor: safetyQualifications.includes('CAT SIM')
                            ? rowBgColor
                            : '#f3f4f6',
                          color: safetyQualifications.includes('CAT SIM') ? textColor : '#6b7280',
                          fontWeight: 'bold',
                          borderRadius: 2,
                          fontSize: '0.6rem',
                          height: '20px',
                          fontFamily: 'Montserrat',
                        }}
                      />
                    </QualificationTableCell>
                    <QualificationTableCell sx={{ backgroundColor: rowBgColor }}>
                      <Chip
                        label={safetyQualifications.includes('CAT III') ? 'Yes' : 'No'}
                        size="small"
                        sx={{
                          backgroundColor: safetyQualifications.includes('CAT III')
                            ? rowBgColor
                            : '#f3f4f6',
                          color: safetyQualifications.includes('CAT III') ? textColor : '#6b7280',
                          fontWeight: 'bold',
                          borderRadius: 2,
                          fontSize: '0.6rem',
                          height: '20px',
                          fontFamily: 'Montserrat',
                        }}
                      />
                    </QualificationTableCell>
                    {/* End new Safety Qualification columns */}
                    <LargeTableCell>
                      <Chip
                        label={flight.TakeOffAirfield}
                        size="small"
                        sx={{
                          backgroundColor: rowBgColor,
                          color: textColor,
                          fontWeight: 'bold',
                          borderRadius: 2,
                          fontSize: '0.6rem',
                          height: '20px',
                          fontFamily: 'Montserrat',
                        }}
                      />
                    </LargeTableCell>
                    <LargeTableCell>
                      <Chip
                        label={flight.LandingAirfield}
                        size="small"
                        sx={{
                          backgroundColor: rowBgColor,
                          color: textColor,
                          fontWeight: 'bold',
                          borderRadius: 2,
                          fontSize: '0.6rem',
                          height: '20px',
                          fontFamily: 'Montserrat',
                        }}
                      />
                    </LargeTableCell>
                  </TableRowStyled>
                );
              })}
            </TableBody>
          </Table>
        </TableContainerStyled>
      </CardContent>
    </CardStyled>
  );
};

export default FlightTable;