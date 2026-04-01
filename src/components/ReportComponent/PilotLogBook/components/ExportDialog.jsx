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

const sanitizeString = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const sanitizeFileName = (fileName) => {
  return fileName.replace(/[^\w\s-]/gi, '').replace(/\s+/g, '_');
};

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

  const handleExport = async () => {
    if (!data || data.length === 0 || selectedColumns.length === 0) {
      setError('No data or columns selected for export');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const exportData = data.map((row) => {
        const newRow = {};
        selectedColumns.forEach((col) => {
          const column = columns.find((c) => c.field === col);
          const headerName = column ? column.headerName : col;
          newRow[sanitizeString(headerName)] = sanitizeString(row[col]) || 'N/A';
        });
        return newRow;
      });

      if (downloadType === 'excel') {
        await exportToExcel(exportData);
      } else {
        await exportToPDF(exportData);
      }
      onClose();
    } catch (error) {
      console.error('Export error:', error);
      setError('Export failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = async (exportData) => {
    try {
      const wb = XLSX.utils.book_new();

      const headers = selectedColumns.map((col) => {
        const column = columns.find((c) => c.field === col);
        return sanitizeString(column ? column.headerName : col);
      });

      const wsData = [headers];
      exportData.forEach((row) => {
        const rowData = headers.map((header) => sanitizeString(row[header]) || 'N/A');
        wsData.push(rowData);
      });

      const ws = XLSX.utils.aoa_to_sheet(wsData);

      const colWidths = headers.map((header, colIndex) => {
        const maxLength = wsData.reduce((max, row) => {
          const cellValue = row[colIndex] ? sanitizeString(row[colIndex].toString()) : '';
          return Math.max(max, cellValue.length);
        }, header.length);
        return { wch: Math.max(10, maxLength + 2) };
      });
      ws['!cols'] = colWidths;

      const range = XLSX.utils.decode_range(ws['!ref']);
      for (let row = range.s.r; row <= range.e.r; row++) {
        for (let col = range.s.c; col <= range.e.c; col++) {
          const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
          if (!ws[cellAddress]) continue;

          ws[cellAddress].s = {
            font: {
              name: 'Aptos Narrow',
              sz: 10,
              bold: row === 0,
            },
            alignment: {
              horizontal: 'center',
              vertical: 'center',
              wrapText: true,
            },
            border: {
              top: { style: 'thin', color: { rgb: '000000' } },
              bottom: { style: 'thin', color: { rgb: '000000' } },
              left: { style: 'thin', color: { rgb: '000000' } },
              right: { style: 'thin', color: { rgb: '000000' } },
            },
            fill:
              row === 0
                ? {
                    patternType: 'solid',
                    fgColor: { rgb: '0097A7' },
                  }
                : undefined,
          };
        }
      }

      XLSX.utils.book_append_sheet(wb, ws, 'PilotLogBook');

      const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const fileName = sanitizeFileName(`StatMach_PilotLogBookReport_${date}`);

      XLSX.writeFile(wb, `${fileName}.xlsx`);
    } catch (error) {
      console.error('Excel export error:', error);
      throw new Error('Excel export failed');
    }
  };

  const exportToPDF = async (exportData) => {
    try {
      const doc = new jsPDF('l', 'mm', 'a4');

      doc.setFontSize(16);
      doc.text('StatMach_PilotLogBookReport_', 15, 15);

      doc.setFontSize(10);
      let yPos = 25;
      Object.entries(filters).forEach(([key, value]) => {
        if (value && (Array.isArray(value) ? value.length > 0 : value)) {
          const filterText = `${sanitizeString(key)}: ${
            Array.isArray(value)
              ? value.map((v) => sanitizeString(v)).join(', ')
              : sanitizeString(value)
          }`;
          doc.text(filterText, 15, yPos);
          yPos += 5;
        }
      });

      const headers = selectedColumns.map((col) => {
        const column = columns.find((c) => c.field === col);
        return sanitizeString(column ? column.headerName : col);
      });

      const tableData = exportData.map((row) =>
        headers.map((header) => sanitizeString(row[header]) || 'N/A'),
      );

      doc.autoTable({
        head: [headers],
        body: tableData,
        startY: yPos + 5,
        styles: {
          fontSize: 8,
          cellPadding: 2,
        },
        headStyles: {
          fillColor: [0, 151, 167],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
        },
        theme: 'grid',
        margin: { top: 30 },
      });

      const fileName = sanitizeFileName(
        `StatMach_PilotLogBookReport_${new Date().toISOString().slice(0, 10)}`,
      );
      doc.save(`${fileName}.pdf`);
    } catch (error) {
      console.error('PDF export error:', error);
      throw new Error('PDF export failed');
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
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
                onClick={handleSelectAllColumns}
                size="small"
                sx={{
                  textTransform: 'none',
                  fontFamily: 'Montserrat',
                }}
              >
                {selectedColumns.length === columns.length ? 'Deselect All' : 'Select All'}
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
                      checked={selectedColumns.includes(column.field)}
                      onChange={() => handleColumnToggle(column.field)}
                      sx={{
                        '&.Mui-checked': {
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
            disabled={selectedColumns.length === 0 || loading}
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
