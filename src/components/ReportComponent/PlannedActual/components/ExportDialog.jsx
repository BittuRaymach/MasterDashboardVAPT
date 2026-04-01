import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  FormGroup,
  FormControlLabel,
  Checkbox,
  RadioGroup,
  Radio,
  Box,
  Typography,
  Divider,
  Alert,
  Snackbar,
} from '@mui/material';
import * as XLSX from 'xlsx-js-style';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

// Define mandatory columns by their field names
const MANDATORY_COLUMNS = [
  'ID',
  'Name',
  'Rank',
  'Base',
  'Fleet',
  'CrewStatus',
  'RosterType',
];

const ExportDialog = ({
  open,
  onClose,
  data,
  columns,
  filters,
  selectedColumns,
  handleColumnToggle,
  handleSelectAllColumns,
}) => {
  const [loading, setLoading] = useState(false);
  const [downloadType, setDownloadType] = useState('excel');
  const [error, setError] = useState(null);

  // Modified handleColumnToggle to prevent toggling mandatory columns
  const onColumnToggle = (field) => {
    if (MANDATORY_COLUMNS.includes(field)) {
      return; // Prevent toggling mandatory columns
    }
    handleColumnToggle(field);
  };

  // Modified handleSelectAllColumns to handle select/deselect logic
  const onSelectAllColumns = () => {
    if (selectedColumns.length === columns.length) {
      // Deselect non-mandatory columns only
      handleSelectAllColumns(MANDATORY_COLUMNS);
    } else {
      // Select all columns
      handleSelectAllColumns(columns.map((col) => col.field));
    }
  };

  const handleExport = async () => {
    if (!data || data.length === 0) {
      setError('No data available for export');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // Ensure mandatory columns are included with selected columns
      const exportColumns = [...new Set([...MANDATORY_COLUMNS, ...selectedColumns])];
      
      // Create export data with proper column headers
      const exportData = data.map((row) => {
        const newRow = {};
        exportColumns.forEach((col) => {
          const column = columns.find((c) => c.field === col);
          const headerName = column ? column.headerName : col;
          newRow[headerName] = row[col] || (MANDATORY_COLUMNS.includes(col) ? '0' : '-');
        });
        return newRow;
      });

      if (downloadType === 'excel') {
        await exportToExcel(exportData, exportColumns);
      } else {
        await exportToPDF(exportData, exportColumns);
      }
      onClose();
    } catch (error) {
      console.error('Export failed:', error);
      setError('Export failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = async (exportData, exportColumns) => {
    try {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([]);
      
      // Define column headers
      const headers = exportColumns.map((col) => {
        const column = columns.find((c) => c.field === col);
        return column ? column.headerName : col;
      });
      
      // Calculate max width for each column based on content
      const wscols = headers.map((header) => {
        const maxContentLength = Math.max(
          header.length,
          ...exportData.map((row) => String(row[header] || '0').length)
        );
        // Calculate width with padding, minimum 10 characters, max 50
        return { wch: Math.min(Math.max(10, maxContentLength + 4), 50) };
      });
      ws['!cols'] = wscols;
      
      // Add column headers at the top (row 1)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: 'A1' });
      
      // Add data starting from row 2
      const dataRows = exportData.map((row) =>
        headers.map((header) => row[header] || '0')
      );
      XLSX.utils.sheet_add_aoa(ws, dataRows, { origin: 'A2' });
      
      // Define row heights - increased for better text wrapping
      const rowHeights = [{ hpt: 30 }]; // Header row height
      for (let i = 0; i < dataRows.length; i++) {
        rowHeights.push({ hpt: 30 }); // Data row heights
      }
      ws['!rows'] = rowHeights;
      
      // Style column headers (row 1)
      const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:L' + (dataRows.length + 1));
      for (let c = 0; c <= range.e.c; c++) {
        const cellAddress = XLSX.utils.encode_cell({ r: 0, c });
        const cell = ws[cellAddress] || { t: 's', v: headers[c] || '' };
        ws[cellAddress] = cell;
        
        // Check if this is a mandatory column
        const isMandatory = MANDATORY_COLUMNS.includes(exportColumns[c]);
        
        cell.s = {
          fill: { 
            patternType: 'solid', 
            fgColor: { rgb: isMandatory ? 'FF7B57' : 'D3D3D3' } 
          },
          font: { name: 'Aptos Narrow', sz: 10, bold: true, color: { rgb: 'FFFFFF' } },
          alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } },
          },
        };
      }
      
      // Style data rows
      for (let r = 1; r <= range.e.r; r++) {
        for (let c = 0; c <= range.e.c; c++) {
          const cellAddress = XLSX.utils.encode_cell({ r, c });
          const cell = ws[cellAddress] || { t: 's', v: '' };
          ws[cellAddress] = cell;
          
          // Check if this is the RosterType column
          const isRosterType = exportColumns[c] === 'RosterType';
          
          // Alternate row colors - light cyan for odd rows, light gray for even
          const isOddRow = r % 2 === 1;
          const rowColor = isOddRow ? 'E0F7FA' : 'F5F5F5';
          
          cell.s = {
            fill: { 
              patternType: 'solid', 
              fgColor: { rgb: isRosterType ? 'EEEEEE' : rowColor } 
            },
            font: { name: 'Aptos Narrow', sz: 10, color: { rgb: '000000' } },
            alignment: { 
              horizontal: c === 1 ? 'left' : 'center', 
              vertical: 'center', 
              wrapText: true 
            },
            border: {
              top: { style: 'thin', color: { rgb: 'D3D3D3' } },
              bottom: { style: 'thin', color: { rgb: 'D3D3D3' } },
              left: { style: 'thin', color: { rgb: 'D3D3D3' } },
              right: { style: 'thin', color: { rgb: 'D3D3D3' } },
            },
          };
        }
      }
      
      XLSX.utils.book_append_sheet(wb, ws, 'PlannedvsActual');
      const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      XLSX.writeFile(wb, `StatMach_PlannedvsActual_${date}.xlsx`, {
        cellStyles: true,
        bookSST: true,
      });
    } catch (error) {
      console.error('Excel export error:', error);
      throw new Error('Excel export failed: ' + error.message);
    }
  };

  const exportToPDF = async (exportData, exportColumns) => {
    try {
      const doc = new jsPDF('l', 'mm', 'a4');
      doc.setFont('Aptos Narrow');
      doc.setFontSize(10);
      doc.text('StatMach Payroll Report', 15, 15);
      let yPos = 25;
      Object.entries(filters).forEach(([key, value]) => {
        if (value && (Array.isArray(value) ? value.length > 0 : value)) {
          const filterText = `${key}: ${Array.isArray(value) ? value.join(', ') : value}`;
          doc.text(filterText, 15, yPos);
          yPos += 5;
        }
      });
      
      // Define column headers
      const headers = exportColumns.map((col) => {
        const column = columns.find((c) => c.field === col);
        return column ? column.headerName : col;
      });
      
      // Prepare table data
      const tableData = exportData.map((row) =>
        headers.map((header) => row[header] || '0')
      );
      
      // Calculate max width for each column based on content
      const columnStyles = {};
      headers.forEach((header, index) => {
        const maxContentLength = Math.max(
          header.length,
          ...exportData.map((row) => String(row[header] || '0').length)
        );
        // Convert character length to mm with better scaling
        const cellWidth = Math.min(Math.max(15, maxContentLength * 2.5), 60);
        
        // Check if this is a mandatory column
        const isMandatory = MANDATORY_COLUMNS.includes(exportColumns[index]);
        
        columnStyles[index] = {
          cellWidth: cellWidth,
          halign: index === 1 ? 'left' : 'center',
          font: 'Aptos Narrow',
          fontStyle: 'bold',
          fillColor: isMandatory ? [255, 123, 87] : [211, 211, 211], // Orange for mandatory, gray for others
        };
      });
      
      doc.autoTable({
        head: [headers],
        body: tableData,
        startY: yPos + 5,
        styles: {
          font: 'Aptos Narrow',
          fontSize: 10,
          cellPadding: 3,
          minCellHeight: 10,
          overflow: 'linebreak',
        },
        headStyles: {
          textColor: [255, 255, 255],
          fontSize: 10,
          halign: 'center',
          font: 'Aptos Narrow',
          fontStyle: 'bold',
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245], // Light gray for even rows
        },
        columnStyles,
        theme: 'grid',
        margin: { top: 30 },
        didParseCell: (data) => {
          if (data.row.section === 'body') {
            // Check if this is the RosterType column
            const isRosterType = exportColumns[data.column.index] === 'RosterType';
            
            // Set row colors - light cyan for odd rows
            const isOddRow = data.row.index % 2 === 0;
            
            if (isRosterType) {
              data.cell.styles.fillColor = [238, 238, 238]; // Light gray for RosterType
            } else if (isOddRow) {
              data.cell.styles.fillColor = [224, 247, 250]; // Light cyan for odd rows
            } else {
              data.cell.styles.fillColor = [245, 245, 245]; // Light gray for even rows
            }
            
            data.cell.styles.fontSize = 10;
            data.cell.styles.fontStyle = 'normal';
            data.cell.styles.halign = data.column.index === 1 ? 'left' : 'center';
          }
        },
      });
      
      doc.save(`StatMach_Planned/Actual_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
      console.error('PDF export error:', error);
      throw new Error('PDF export failed: ' + error.message);
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          sx: {
            fontFamily: 'Montserrat, sans-serif',
          },
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: '#0097A7',
            color: 'white',
            fontFamily: 'Montserrat',
          }}
        >
          Export Options
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontFamily: 'Montserrat' }}>
              Export Format
            </Typography>
            <FormControl component="fieldset">
              <RadioGroup
                row
                value={downloadType}
                onChange={(e) => setDownloadType(e.target.value)}
              >
                <FormControlLabel
                  value="excel"
                  control={<Radio />}
                  label="Excel"
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontFamily: 'Montserrat',
                    },
                  }}
                />
                <FormControlLabel
                  value="pdf"
                  control={<Radio />}
                  label="PDF"
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontFamily: 'Montserrat',
                    },
                  }}
                />
              </RadioGroup>
            </FormControl>
          </Box>
          <Divider sx={{ my: 2 }} />
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="subtitle1" sx={{ fontFamily: 'Montserrat' }}>
                Select Columns
              </Typography>
              <Button
                onClick={onSelectAllColumns}
                size="small"
                sx={{
                  textTransform: 'none',
                  fontFamily: 'Montserrat',
                }}
              >
                {selectedColumns.length === columns.length ? 'Deselect Non-Mandatory' : 'Select All'}
              </Button>
            </Box>
            <FormGroup
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: 1,
              }}
            >
              {columns.map((column) => (
                <FormControlLabel
                  key={column.field}
                  control={
                    <Checkbox
                      checked={selectedColumns.includes(column.field) || MANDATORY_COLUMNS.includes(column.field)}
                      onChange={() => onColumnToggle(column.field)}
                      disabled={MANDATORY_COLUMNS.includes(column.field)}
                      sx={{
                        '&.Mui-checked': {
                          color: '#0097A7',
                        },
                        '&.Mui-disabled': {
                          color: '#0097A7',
                        },
                      }}
                    />
                  }
                  label={column.headerName}
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontFamily: 'Montserrat',
                      fontSize: '0.875rem',
                    },
                  }}
                />
              ))}
            </FormGroup>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={onClose}
            sx={{
              fontFamily: 'Montserrat',
              color: '#0097A7',
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            variant="contained"
            disabled={loading}
            sx={{
              bgcolor: '#0097A7',
              '&:hover': {
                bgcolor: '#00838F',
              },
              fontFamily: 'Montserrat',
            }}
          >
            {loading ? 'Exporting...' : 'Export'}
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ExportDialog;