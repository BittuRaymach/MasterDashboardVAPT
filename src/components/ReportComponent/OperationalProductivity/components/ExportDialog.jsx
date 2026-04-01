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
  const [downloadType, setDownloadType] = useState('excel');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info',
  });

  const handleExport = async () => {
    if (!data || data.length === 0) {
      setSnackbar({
        open: true,
        message: 'No data available to export',
        severity: 'warning',
      });
      return;
    }
    setLoading(true);

    try {
      const exportData = data.map((row) => {
        const newRow = {};
        selectedColumns.forEach((col) => {
          if (typeof row[col] === 'number') {
            newRow[col] = row[col].toFixed(1);
          } else {
            newRow[col] = sanitizeString(row[col]) || 'N/A';
          }
        });
        return newRow;
      });

      if (downloadType === 'excel') {
        await exportToExcel(exportData);
      } else {
        await exportToPDF(exportData);
      }
      onClose();
      setSnackbar({
        open: true,
        message: 'Export completed successfully',
        severity: 'success',
      });
    } catch (error) {
      console.error('Export error:', error);
      setSnackbar({
        open: true,
        message: 'Export failed. Please try again.',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = async (exportData) => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData, {
      header: selectedColumns,
    });

    const headerRange = XLSX.utils.decode_range(ws['!ref']);
    for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
      const cellRef = XLSX.utils.encode_cell({ r: 0, c: col });
      if (!ws[cellRef]) continue;

      ws[cellRef].s = {
        font: { bold: true, name: 'Montserrat' },
        fill: { fgColor: { rgb: '0097A7' } },
        alignment: { horizontal: 'center', vertical: 'center' },
      };
    }

    const colWidths = selectedColumns.map(() => ({ wch: 15 }));
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, 'Operational Productivity');

    const date = new Date().toISOString().slice(0, 10);
    const fileName = sanitizeFileName(`Operational_Productivity_${date}`);
    XLSX.writeFile(wb, `${fileName}.xlsx`);
  };

  const exportToPDF = async (exportData) => {
    const doc = new jsPDF('l', 'mm', 'a4');

    doc.setFont('Montserrat', 'bold');
    doc.setFontSize(16);
    doc.text('Operational Productivity Report', 15, 15);

    doc.setFontSize(10);
    doc.setFont('Montserrat', 'normal');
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

    doc.autoTable({
      head: [selectedColumns],
      body: exportData.map((row) => selectedColumns.map((col) => sanitizeString(row[col]))),
      startY: yPos + 5,
      styles: {
        font: 'Montserrat',
        fontSize: 8,
        cellPadding: 2,
        overflow: 'linebreak',
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [0, 151, 167],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      theme: 'grid',
      margin: { top: 30 },
    });

    const date = new Date().toISOString().slice(0, 10);
    const fileName = sanitizeFileName(`Operational_Productivity_${date}`);
    doc.save(`${fileName}.pdf`);
  };

  return (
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
            <RadioGroup row value={downloadType} onChange={(e) => setDownloadType(e.target.value)}>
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

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Dialog>
  );
};

export default ExportDialog;
