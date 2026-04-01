import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Box,
  Typography,
  CircularProgress,
  Backdrop,
  Snackbar,
  Alert,
} from '@mui/material';
import * as XLSX from 'xlsx-js-style';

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
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  const handleExport = async () => {
    if (!data?.length) {
      setError('No data to export');
      return;
    }

    setExporting(true);
    setProgress(0);
    setError(null);

    try {
      const exportCols = columns.filter((c) => selectedColumns.includes(c.field));
      const headers = exportCols.map((c) => c.headerName);
      const rows = data.map((row) => exportCols.map((col) => row[col.field] ?? ''));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([]);

      let rowIndex = 1;

      // Title
      XLSX.utils.sheet_add_aoa(ws, [['Flight Schedule Export']], { origin: 'A1' });
      rowIndex += 2;

      // Filters summary
      const filterSummary = [];
      if (filters.FromDate) filterSummary.push(`From: ${filters.FromDate}`);
      if (filters.ToDate) filterSummary.push(`To: ${filters.ToDate}`);
      if (filters.Timezone) filterSummary.push(`Timezone: ${filters.Timezone}`);
      if (filters.Flight?.length) filterSummary.push(`Flights: ${filters.Flight.join(', ')}`);
      if (filters.TailNo?.length) filterSummary.push(`Regn: ${filters.TailNo.join(', ')}`);
      if (filters.Departure?.length) filterSummary.push(`Dep: ${filters.Departure.join(', ')}`);
      if (filters.Arrival?.length) filterSummary.push(`Arr: ${filters.Arrival.join(', ')}`);

      if (filterSummary.length) {
        XLSX.utils.sheet_add_aoa(ws, [['Filters:']], { origin: `A${rowIndex}` });
        rowIndex++;
        filterSummary.forEach((line, i) => {
          XLSX.utils.sheet_add_aoa(ws, [[line]], { origin: `A${rowIndex + i}` });
        });
        rowIndex += filterSummary.length + 2;
      }

      // Headers
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: `A${rowIndex}` });
      const headerRow = rowIndex - 1;
      rowIndex++;

      // Data in chunks
      const chunkSize = 300;
      for (let i = 0; i < rows.length; i += chunkSize) {
        const chunk = rows.slice(i, i + chunkSize);
        XLSX.utils.sheet_add_aoa(ws, chunk, { origin: `A${rowIndex}` });
        rowIndex += chunk.length;
        setProgress(Math.round(((i + chunk.length) / rows.length) * 100));
        await new Promise((r) => setTimeout(r, 0));
      }

      // Apply styling
      const range = XLSX.utils.decode_range(ws['!ref']);

      // Auto column width
      ws['!cols'] = headers.map((header, i) => {
        let maxLen = header.length;
        for (let r = headerRow + 1; r <= range.e.r; r++) {
          const cell = ws[XLSX.utils.encode_cell({ r, c: i })];
          if (cell?.v) maxLen = Math.max(maxLen, String(cell.v).length);
        }
        return { wch: Math.min(60, Math.max(10, maxLen + 3)) };
      });

      // Header style
      for (let c = 0; c < headers.length; c++) {
        const addr = XLSX.utils.encode_cell({ r: headerRow, c });
        if (ws[addr]) {
          ws[addr].s = {
            font: { sz: 12, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '0097A7' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: {
              top: { style: 'thin' },
              bottom: { style: 'thin' },
              left: { style: 'thin' },
              right: { style: 'thin' },
            },
          };
        }
      }

      // Data rows style (alternating colors)
      for (let r = headerRow + 1; r <= range.e.r; r++) {
        const isEven = (r - headerRow - 1) % 2 === 0;
        const bgColor = isEven ? 'F0F8FF' : 'FAFAFA';
        for (let c = 0; c < headers.length; c++) {
          const addr = XLSX.utils.encode_cell({ r, c });
          if (ws[addr]) {
            ws[addr].s = {
              font: { sz: 11 },
              fill: { fgColor: { rgb: bgColor } },
              alignment: { horizontal: c === 1 ? 'left' : 'center', vertical: 'center' },
              border: {
                top: { style: 'thin', color: { rgb: 'D3D3D3' } },
                bottom: { style: 'thin', color: { rgb: 'D3D3D3' } },
                left: { style: 'thin' },
                right: { style: 'thin' },
              },
            };
          }
        }
      }

      XLSX.utils.book_append_sheet(wb, ws, 'Flight Schedule');

      const filename = `Flight_Schedule_${new Date().toISOString().slice(0, 10)}.xlsx`;
      XLSX.writeFile(wb, filename, { cellStyles: true });

      onClose();
    } catch (err) {
      setError('Export failed: ' + err.message);
    } finally {
      setExporting(false);
      setProgress(0);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#0097A7', color: 'white' }}>
          Export Flight Schedule
        </DialogTitle>

        <DialogContent sx={{ mt: 2 }}>
          <Typography variant="subtitle1" gutterBottom>
            Select Columns
          </Typography>

          <FormGroup
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 1,
              maxHeight: 340,
              overflowY: 'auto',
            }}
          >
            {columns.map((col) => (
              <FormControlLabel
                key={col.field}
                control={
                  <Checkbox
                    checked={selectedColumns.includes(col.field)}
                    onChange={() => handleColumnToggle(col.field)}
                  />
                }
                label={col.headerName}
              />
            ))}
          </FormGroup>

          <Box sx={{ mt: 2 }}>
            <Button size="small" onClick={handleSelectAllColumns}>
              Select / Deselect All
            </Button>
          </Box>

          {exporting && (
            <Box sx={{ mt: 4, textAlign: 'center' }}>
              <CircularProgress size={32} />
              <Typography variant="body2" sx={{ mt: 1 }}>
                Exporting... {progress}%
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} disabled={exporting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleExport}
            disabled={exporting || !data?.length}
            sx={{ bgcolor: '#0097A7' }}
          >
            {exporting ? 'Exporting...' : 'Export'}
          </Button>
        </DialogActions>
      </Dialog>

      <Backdrop open={exporting} sx={{ zIndex: 1500 }}>
        <Box sx={{ textAlign: 'center', color: 'white' }}>
          <CircularProgress color="inherit" />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Preparing Excel file... {progress}%
          </Typography>
        </Box>
      </Backdrop>

      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ExportDialog;