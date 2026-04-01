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
  LinearProgress,
  Typography,
  Box,
  TextField,
  Tab,
  Tabs,
  Alert,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import EmailIcon from '@mui/icons-material/Email';
import PrintIcon from '@mui/icons-material/Print';
import * as XLSX from 'xlsx-js-style';
import { BASE_URL } from '../../constant/path';

// Utility function for sanitizing HTML content
const sanitizeHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// More robust email validation
const validateEmail = (email) => {
  // RFC 5322 compliant regex
  return /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(
    email,
  );
};

const DownloadPopup = ({ open, onClose, data, columns }) => {
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [apiError, setApiError] = useState('');

  const handleColumnToggle = (columnField) => {
    setSelectedColumns((prev) =>
      prev.includes(columnField)
        ? prev.filter((col) => col !== columnField)
        : [...prev, columnField],
    );
  };

  const handleSelectAll = () => {
    setSelectedColumns(
      selectedColumns.length === columns.length ? [] : columns.map((col) => col.field),
    );
  };

  const simulateProgress = (callback) => {
    setDownloading(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setDownloading(false);
          callback();
          return 0;
        }
        return prev + 10;
      });
    }, 200);
  };

  // Sanitize data before export
  const getFilteredData = () => {
    return data.map((row) => {
      const sanitizedRow = {};
      selectedColumns.forEach((col) => {
        // Sanitize each cell value to prevent XSS
        sanitizedRow[col] = sanitizeHtml(row[col]);
      });
      return sanitizedRow;
    });
  };

  const handleDownload = () => {
    if (!selectedColumns.length) return;

    try {
      simulateProgress(() => {
        const filteredData = getFilteredData();
        const ws = XLSX.utils.json_to_sheet(filteredData);

        // Add styling to the header row
        const range = XLSX.utils.decode_range(ws['!ref']);
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const address = XLSX.utils.encode_cell({ r: 0, c: C });
          if (!ws[address]) continue;
          ws[address].s = {
            font: { bold: true },
            fill: { fgColor: { rgb: 'FFF85A3E' } },
            alignment: { horizontal: 'center' },
          };
        }

        // Set column widths
        const colWidths = selectedColumns.map(() => ({ wch: 15 }));
        ws['!cols'] = colWidths;

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Report');
        XLSX.writeFile(wb, 'report.xlsx');
        onClose();
      });
    } catch (error) {
      console.error('Download failed:', error);
      setApiError('Failed to generate report. Please try again.');
      setDownloading(false);
    }
  };

  const handleEmail = async () => {
    if (!email || !selectedColumns.length) return;
    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      return;
    }
    setEmailError('');
    setApiError('');

    try {
      setDownloading(true);
      setProgress(0);

      // Prepare the data
      const filteredData = getFilteredData();

      // Create progress simulation
      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev >= 90 ? 90 : prev + 10));
      }, 200);

      // Get CSRF token from meta tag or cookie
      const getCsrfToken = () => {
        const metaTag = document.querySelector('meta[name="csrf-token"]');
        return metaTag ? metaTag.getAttribute('content') : '';
      };

      // Send email request to backend with CSRF protection
      const response = await fetch(`${BASE_URL}/sendReportEmail`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': getCsrfToken(), // Add CSRF token
        },
        credentials: 'include', // Include cookies for authentication
        body: JSON.stringify({
          email: email,
          data: filteredData,
          columns: selectedColumns,
          reportName: 'Report Export',
        }),
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        // Generic error message to avoid information disclosure
        throw new Error('Request failed');
      }

      setProgress(100);
      setTimeout(() => {
        setDownloading(false);
        onClose();
      }, 500);
    } catch (error) {
      console.error('Email sending failed:', error);
      // Generic error message to avoid information disclosure
      setEmailError('Failed to send email. Please try again later.');
      setDownloading(false);
      setProgress(0);
    }
  };

  const handlePrint = () => {
    if (!selectedColumns.length) return;

    try {
      simulateProgress(() => {
        const filteredData = getFilteredData();
        const printWindow = window.open('', '_blank');

        // Sanitize column headers
        const sanitizedHeaders = selectedColumns.map((col) => sanitizeHtml(col));

        // Generate table rows with sanitized content
        const tableRows = filteredData
          .map((row) => {
            const cells = selectedColumns.map((col) => `<td>${sanitizeHtml(row[col])}</td>`);
            return `<tr>${cells.join('')}</tr>`;
          })
          .join('');

        const html = `
          <html>
            <head>
              <title>Report</title>
              <style>
                body { font-family: Arial, sans-serif; }
                table { border-collapse: collapse; width: 100%; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f85a3e; color: white; }
                tr:nth-child(even) { background-color: #f9f9f9; }
              </style>
            </head>
            <body>
              <table>
                <thead>
                  <tr>${sanitizedHeaders.map((header) => `<th>${header}</th>`).join('')}</tr>
                </thead>
                <tbody>
                  ${tableRows}
                </tbody>
              </table>
            </body>
          </html>
        `;

        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.print();
        onClose();
      });
    } catch (error) {
      console.error('Print failed:', error);
      setApiError('Failed to prepare report for printing. Please try again.');
      setDownloading(false);
    }
  };

  return (
    <Dialog open={open} onClose={!downloading ? onClose : undefined} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontFamily: 'Montserrat', bgcolor: '#f85a3e', color: 'white' }}>
        Export Options
      </DialogTitle>

      <DialogContent>
        <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)} sx={{ mb: 2 }}>
          <Tab icon={<DownloadIcon />} label="Download" />
          <Tab icon={<EmailIcon />} label="Email" />
          <Tab icon={<PrintIcon />} label="Print" />
        </Tabs>

        {downloading && (
          <Box sx={{ width: '100%', mb: 2 }}>
            <LinearProgress variant="determinate" value={progress} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {progress}% Complete
            </Typography>
          </Box>
        )}

        {apiError && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              '& .MuiAlert-message': {
                fontFamily: 'Montserrat',
              },
            }}
          >
            {apiError}
          </Alert>
        )}

        <Box sx={{ mb: 2 }}>
          <Button
            onClick={handleSelectAll}
            variant="outlined"
            size="small"
            sx={{ mb: 2, fontFamily: 'Montserrat' }}
          >
            {selectedColumns.length === columns.length ? 'Deselect All' : 'Select All'}
          </Button>

          <FormGroup>
            {columns.map((column) => (
              <FormControlLabel
                key={column.field}
                control={
                  <Checkbox
                    checked={selectedColumns.includes(column.field)}
                    onChange={() => handleColumnToggle(column.field)}
                  />
                }
                label={column.headerName}
                sx={{ fontFamily: 'Montserrat' }}
              />
            ))}
          </FormGroup>
        </Box>

        {activeTab === 1 && (
          <Box>
            <TextField
              fullWidth
              label="Email Address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError('');
              }}
              error={!!emailError}
              helperText={emailError}
              inputProps={{
                maxLength: 254, // RFC 5321 limit
                autoComplete: 'email',
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  fontFamily: 'Montserrat',
                },
                '& .MuiInputLabel-root': {
                  fontFamily: 'Montserrat',
                },
              }}
            />
            {emailError && (
              <Alert
                severity="error"
                sx={{
                  mb: 2,
                  '& .MuiAlert-message': {
                    fontFamily: 'Montserrat',
                  },
                }}
              >
                {emailError}
              </Alert>
            )}
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 2,
                fontFamily: 'Montserrat',
              }}
            >
              The report will be sent to your email address as an Excel attachment.
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={downloading} sx={{ fontFamily: 'Montserrat' }}>
          Cancel
        </Button>
        <Button
          onClick={activeTab === 0 ? handleDownload : activeTab === 1 ? handleEmail : handlePrint}
          variant="contained"
          disabled={downloading || !selectedColumns.length || (activeTab === 1 && !email)}
          sx={{
            bgcolor: '#0097A7',
            fontFamily: 'Montserrat',
            '&:hover': { bgcolor: '#007c8c' },
          }}
        >
          {activeTab === 0 ? 'Download Excel' : activeTab === 1 ? 'Send Email' : 'Print Report'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DownloadPopup;
