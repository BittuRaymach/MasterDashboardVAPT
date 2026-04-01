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
  CircularProgress,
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

  const prepareExportData = (data, selectedColumns) => {
    return data.map((row) => {
      const newRow = {};
      selectedColumns.forEach((col) => {
        if (typeof row[col] === 'number') {
          newRow[col] = row[col] || 0;
        } else {
          newRow[col] = sanitizeString(row[col]) || 'N/A';
        }
      });
      return newRow;
    });
  };

  const handleExport = async () => {
    if (!data || data.length === 0 || selectedColumns.length === 0) {
      setError('Please select at least one column to export');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const exportData = prepareExportData(data, selectedColumns);

      if (downloadType === 'excel') {
        await exportToExcel(exportData);
      } else {
        await exportToPDF(exportData);
      }
      onClose();
    } catch (error) {
      console.error(error);
      setError('Failed to export data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = async (exportData) => {
    return new Promise((resolve, reject) => {
      try {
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
            fill: { fgColor: { rgb: 'FF6322' } },
            alignment: { horizontal: 'center', vertical: 'center' },
          };
        }

        const colWidths = selectedColumns.map(() => ({ wch: 15 }));
        ws['!cols'] = colWidths;

        XLSX.utils.book_append_sheet(wb, ws, 'Crew Roster Statistics');

        setTimeout(() => {
          try {
            const date = new Date().toISOString().slice(0, 10);
            const fileName = sanitizeFileName(`Crew_Roster_Statistics_${date}`);
            XLSX.writeFile(wb, `${fileName}.xlsx`);
            resolve();
          } catch (err) {
            reject(err);
          }
        }, 0);
      } catch (err) {
        reject(err);
      }
    });
  };

  const exportToPDF = async (exportData) => {
    return new Promise((resolve, reject) => {
      try {
        const doc = new jsPDF('l', 'mm', 'a4');

        doc.setFontSize(16);
        doc.text('Crew Roster Statistics Report', 15, 15);

        doc.setFontSize(10);
        let yPos = 25;

        const activeFilters = Object.entries(filters)
          .filter(([, value]) => value && (Array.isArray(value) ? value.length > 0 : value))
          .slice(0, 5);

        activeFilters.forEach(([key, value]) => {
          const filterText = `${sanitizeString(key)}: ${
            Array.isArray(value)
              ? value.map((v) => sanitizeString(v)).join(', ')
              : sanitizeString(value)
          }`;
          doc.text(filterText, 15, yPos);
          yPos += 5;
        });

        const headers = selectedColumns.map((col) => {
          const column = columns.find((c) => c.field === col);
          return sanitizeString(column ? column.headerName : col);
        });

        const chunkSize = 50;
        const processChunk = async (startIndex) => {
          const chunk = exportData.slice(startIndex, startIndex + chunkSize);
          if (chunk.length === 0) {
            const date = new Date().toISOString().slice(0, 10);
            const fileName = sanitizeFileName(`Crew_Roster_Statistics_${date}`);
            doc.save(`${fileName}.pdf`);
            resolve();
            return;
          }

          if (startIndex > 0) {
            doc.addPage();
          }

          doc.autoTable({
            head: startIndex === 0 ? [headers] : [],
            body: chunk.map((row) =>
              selectedColumns.map((col) => sanitizeString(row[col]) || 'N/A'),
            ),
            startY: startIndex === 0 ? yPos + 5 : 15,
            styles: {
              fontSize: 8,
              cellPadding: 2,
              overflow: 'linebreak',
              halign: 'center',
            },
            headStyles: {
              fillColor: [255, 99, 34],
              textColor: [255, 255, 255],
              fontStyle: 'bold',
              halign: 'center',
            },
            theme: 'grid',
            margin: { top: 30 },
            tableWidth: 'auto',
            columnStyles: {
              1: { cellWidth: 40 },
              5: { cellWidth: 35 },
              10: { cellWidth: 30 },
              11: { cellWidth: 35 },
            },
          });

          setTimeout(() => {
            processChunk(startIndex + chunkSize);
          }, 100);
        };

        processChunk(0);
      } catch (err) {
        console.error(err);
        reject(new Error('Failed to generate PDF. Please try again.'));
      }
    });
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
            bgcolor: '#ff6322',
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
                          color: '#ff6322',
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
          {error && (
            <Alert severity="error" sx={{ mb: 2, width: '100%' }}>
              {error}
            </Alert>
          )}
          <Button
            onClick={onClose}
            disabled={loading}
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
            {loading ? (
              <>
                <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} />
                Exporting...
              </>
            ) : (
              'Export'
            )}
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
