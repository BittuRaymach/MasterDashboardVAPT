import { useState } from "react";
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
  Backdrop,
} from "@mui/material";
import * as XLSX from "xlsx-js-style";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { DEFAULT_VISIBLE_COLUMNS } from "./ReportListTable";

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
  const [downloadType, setDownloadType] = useState("excel");
  const [error, setError] = useState(null);
  const [exportProgress, setExportProgress] = useState(0);

  const handleExport = async () => {
    if (!data || data.length === 0) {
      setError("No data available for export");
      return;
    }
    setLoading(true);
    setError(null);
    setExportProgress(0);

    try {
      // Use selected columns directly, no need to merge with DEFAULT_VISIBLE_COLUMNS
      const exportColumns = selectedColumns;

      // Create export data with proper column headers
      const exportData = data.map((row) => {
        const newRow = {};
        exportColumns.forEach((col) => {
          const column = columns.find((c) => c.field === col);
          const headerName = column ? column.headerName : col;
          newRow[headerName] = row[col] || "-";
        });
        return newRow;
      });

      if (downloadType === "excel") {
        await exportToExcel(exportData, exportColumns);
      } else {
        await exportToPDF(exportData, exportColumns);
      }
      onClose();
    } catch (error) {
      console.error("Export failed:", error);
      setError("Export failed: " + error.message);
    } finally {
      setLoading(false);
      setExportProgress(0);
    }
  };

  const exportToExcel = async (exportData, exportColumns) => {
    return new Promise((resolve, reject) => {
      try {
        // Use setTimeout to allow UI to update
        setTimeout(() => {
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
              ...exportData.map((row) => String(row[header] || "-").length)
            );
            // Calculate width with padding, minimum 10 characters, max 50
            return { wch: Math.min(Math.max(10, maxContentLength + 4), 50) };
          });
          ws["!cols"] = wscols;

          // Add column headers at the top (row 1)
          XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" });

          // Process data in chunks to avoid UI freezing
          const chunkSize = 500; // Process 500 rows at a time
          let currentRow = 2;

          const processChunk = () => {
            const endIndex = Math.min(
              currentRow + chunkSize - 2,
              exportData.length
            );
            const chunk = exportData.slice(currentRow - 2, endIndex);

            const dataRows = chunk.map((row) =>
              headers.map((header) => row[header] || "-")
            );

            XLSX.utils.sheet_add_aoa(ws, dataRows, {
              origin: `A${currentRow}`,
            });

            // Update progress
            const progress = Math.round((endIndex / exportData.length) * 100);
            setExportProgress(progress);

            currentRow = endIndex + 1;

            if (currentRow <= exportData.length) {
              // Process next chunk
              setTimeout(processChunk, 0);
            } else {
              // All chunks processed, continue with styling
              finishExcelExport();
            }
          };

          const finishExcelExport = () => {
            // Define row heights
            ws["!rows"] = [
              { hpt: 25 }, // Column header row height
            ];

            // Style column headers (row 1)
            const range = XLSX.utils.decode_range(
              ws["!ref"] || "A1:L" + (exportData.length + 1)
            );
            for (let c = 0; c <= range.e.c; c++) {
              const cellAddress = XLSX.utils.encode_cell({ r: 0, c });
              const cell = ws[cellAddress] || { t: "s", v: headers[c] || "" };
              ws[cellAddress] = cell;
              cell.s = {
                fill: { patternType: "solid", fgColor: { rgb: "0097A7" } }, // Using CrewSchedule color theme
                font: {
                  name: "Montserrat", // Using Montserrat font
                  sz: 10,
                  bold: true,
                  color: { rgb: "FFFFFF" },
                },
                alignment: { horizontal: "center", vertical: "center" },
                border: {
                  top: { style: "thin", color: { rgb: "000000" } },
                  bottom: { style: "thin", color: { rgb: "000000" } },
                  left: { style: "thin", color: { rgb: "000000" } },
                  right: { style: "thin", color: { rgb: "000000" } },
                },
              };
            }

            // Style data rows with alternating colors - matching the CrewSchedule table
            for (let r = 1; r <= range.e.r; r++) {
              // Determine row color: odd rows (1,3,5...) get light red, even rows (2,4,6...) get light blue
              const isOddRow = r % 2 === 1;
              const rowColor = isOddRow ? "FFE0E0" : "E0F0FF"; // Light red for odd rows, light blue for even rows

              for (let c = 0; c <= range.e.c; c++) {
                const cellAddress = XLSX.utils.encode_cell({ r, c });
                const cell = ws[cellAddress] || { t: "s", v: "" };
                ws[cellAddress] = cell;
                cell.s = {
                  fill: { patternType: "solid", fgColor: { rgb: rowColor } },
                  font: {
                    name: "Montserrat",
                    sz: 10,
                    color: { rgb: "000000" },
                  },
                  alignment: {
                    horizontal: c === 1 ? "left" : "center",
                    vertical: "center",
                  },
                  border: {
                    top: { style: "thin", color: { rgb: "D3D3D3" } },
                    bottom: { style: "thin", color: { rgb: "D3D3D3" } },
                    left: { style: "thin", color: { rgb: "D3D3D3" } },
                    right: { style: "thin", color: { rgb: "D3D3D3" } },
                  },
                };
              }
            }

            XLSX.utils.book_append_sheet(wb, ws, "CrewSchedule");
            const date = new Date()
              .toISOString()
              .slice(0, 10)
              .replace(/-/g, "");
            XLSX.writeFile(wb, `StatMach_CrewSchedule_${date}.xlsx`, {
              cellStyles: true,
              bookSST: true,
            });

            resolve();
          };

          // Start processing chunks
          processChunk();
        }, 100);
      } catch (error) {
        console.error("Excel export error:", error);
        reject(new Error("Excel export failed: " + error.message));
      }
    });
  };

  const exportToPDF = async (exportData, exportColumns) => {
    return new Promise((resolve, reject) => {
      try {
        // Use setTimeout to allow UI to update
        setTimeout(() => {
          const doc = new jsPDF("l", "mm", "a4");
          // Use a standard font for better compatibility
          doc.setFont("helvetica");
          doc.setFontSize(10);
          doc.text("StatMach Crew Schedule Report", 15, 15);
          let yPos = 25;
          Object.entries(filters).forEach(([key, value]) => {
            if (value && (Array.isArray(value) ? value.length > 0 : value)) {
              const filterText = `${key}: ${
                Array.isArray(value) ? value.join(", ") : value
              }`;
              doc.text(filterText, 15, yPos);
              yPos += 5;
            }
          });

          // Define column headers
          const headers = exportColumns.map((col) => {
            const column = columns.find((c) => c.field === col);
            return column ? column.headerName : col;
          });

          // Process data in chunks to avoid UI freezing
          const chunkSize = 100; // Process 100 rows at a time for PDF
          let processedData = [];
          let currentIndex = 0;

          const processChunk = () => {
            const endIndex = Math.min(
              currentIndex + chunkSize,
              exportData.length
            );
            const chunk = exportData.slice(currentIndex, endIndex);

            // Prepare table data for this chunk
            const chunkData = chunk.map((row) =>
              headers.map((header) => row[header] || "-")
            );

            processedData = [...processedData, ...chunkData];

            // Update progress
            const progress = Math.round((endIndex / exportData.length) * 100);
            setExportProgress(progress);

            currentIndex = endIndex;

            if (currentIndex < exportData.length) {
              // Process next chunk
              setTimeout(processChunk, 0);
            } else {
              // All chunks processed, continue with PDF generation
              finishPDFExport(processedData, headers, doc, yPos);
            }
          };

          const finishPDFExport = (tableData, headers, doc, yPos) => {
            // Calculate max width for each column based on content
            const columnStyles = {};
            headers.forEach((header, index) => {
              const maxContentLength = Math.max(
                header.length,
                ...exportData.map((row) => String(row[header] || "-").length)
              );
              // Convert character length to mm with better scaling
              const cellWidth = Math.min(
                Math.max(15, maxContentLength * 2.5),
                60
              );
              columnStyles[index] = {
                cellWidth: cellWidth,
                halign: index === 1 ? "left" : "center",
              };
            });

            doc.autoTable({
              head: [headers],
              body: tableData,
              startY: yPos + 5,
              styles: {
                font: "helvetica",
                fontSize: 9,
                cellPadding: 2,
              },
              headStyles: {
                fillColor: [0, 151, 167], // Using CrewSchedule color theme
                textColor: [255, 255, 255],
                fontSize: 9,
                halign: "center",
                fontStyle: "bold",
              },
              alternateRowStyles: {
                fillColor: [240, 248, 255], // Light blue for alternate rows
              },
              columnStyles,
              theme: "grid",
              margin: { top: 30 },
            });

            doc.save(
              `StatMach_CrewSchedule_${new Date()
                .toISOString()
                .slice(0, 10)}.pdf`
            );

            resolve();
          };

          // Start processing chunks
          processChunk();
        }, 100);
      } catch (error) {
        console.error("PDF export error:", error);
        reject(new Error("PDF export failed: " + error.message));
      }
    });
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
            fontFamily: "Montserrat, sans-serif",
          },
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: "#0097A7",
            color: "white",
            fontFamily: "Montserrat",
          }}
        >
          Export Options
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Box sx={{ mb: 3 }}>
            <Typography
              variant="subtitle1"
              sx={{ mb: 1, fontFamily: "Montserrat" }}
            >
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
                    "& .MuiFormControlLabel-label": {
                      fontFamily: "Montserrat",
                    },
                  }}
                />
                <FormControlLabel
                  value="pdf"
                  control={<Radio />}
                  label="PDF"
                  sx={{
                    "& .MuiFormControlLabel-label": {
                      fontFamily: "Montserrat",
                    },
                  }}
                />
              </RadioGroup>
            </FormControl>
          </Box>
          <Divider sx={{ my: 2 }} />
          <Box>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}
            >
              <Typography variant="subtitle1" sx={{ fontFamily: "Montserrat" }}>
                Select Columns
              </Typography>
              <Button
                onClick={handleSelectAllColumns}
                size="small"
                sx={{
                  textTransform: "none",
                  fontFamily: "Montserrat",
                }}
              >
                Select All / Deselect Optional
              </Button>
            </Box>
            <FormGroup
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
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
                      disabled={DEFAULT_VISIBLE_COLUMNS.includes(column.field)}
                      sx={{
                        "&.Mui-checked": {
                          color: "#0097A7",
                        },
                        "&.Mui-disabled": {
                          color: "#0097A7",
                          opacity: 0.6,
                        },
                      }}
                    />
                  }
                  label={column.headerName}
                  sx={{
                    "& .MuiFormControlLabel-label": {
                      fontFamily: "Montserrat",
                      fontSize: "0.875rem",
                    },
                  }}
                />
              ))}
            </FormGroup>
          </Box>

          {loading && (
            <Box sx={{ mt: 3, textAlign: "center" }}>
              <Typography
                variant="body2"
                sx={{ mb: 1, fontFamily: "Montserrat" }}
              >
                Exporting data... {exportProgress}% complete
              </Typography>
              <Box sx={{ width: "100%", mr: 1 }}>
                <Box
                  sx={{
                    height: 10,
                    backgroundColor: "#e0e0e0",
                    borderRadius: 5,
                  }}
                >
                  <Box
                    sx={{
                      height: "100%",
                      width: `${exportProgress}%`,
                      backgroundColor: "#0097A7",
                      borderRadius: 5,
                      transition: "width 0.3s ease",
                    }}
                  />
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={onClose}
            disabled={loading}
            sx={{
              fontFamily: "Montserrat",
              color: "#0097A7",
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            variant="contained"
            disabled={loading}
            sx={{
              bgcolor: "#0097A7",
              "&:hover": {
                bgcolor: "#00838F",
              },
              fontFamily: "Montserrat",
            }}
          >
            {loading ? "Exporting..." : "Export"}
          </Button>
        </DialogActions>
      </Dialog>

      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={loading}
      >
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress color="inherit" />
          <Typography variant="h6" sx={{ mt: 2, fontFamily: "Montserrat" }}>
            Exporting data... {exportProgress}% complete
          </Typography>
        </Box>
      </Backdrop>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setError(null)}
          severity="error"
          sx={{ width: "100%" }}
        >
          {error}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ExportDialog;
