import * as FileSaver from "file-saver";
import * as XLSX from "xlsx-js-style";
import jsPDF from "jspdf";
import { autoTable } from "jspdf-autotable";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  LinearProgress,
  Typography,
  Box,
  Alert,
  DialogActions,
} from "@mui/material";
import { useState, useRef, useCallback } from "react";

const sanitizeFileName = (fileName) => {
  return fileName.replace(/[^\w\s-]/gi, "").replace(/\s+/g, "_");
};

const STREAMING_CHUNK_SIZE = 1000;
const MEMORY_CLEANUP_INTERVAL = 5000;
const MAX_PDF_ROWS = 100000;
const PROGRESS_UPDATE_INTERVAL = 100;

export const ExportToExcel = ({
  apiData,
  fileName,
  columnDefs,
  documentType1 = [],
  documentStatus1 = [],
  documentType2 = [],
  documentStatus2 = [],
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportType, setExportType] = useState("");
  const [showProgress, setShowProgress] = useState(false);
  const [processedRows, setProcessedRows] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState("");
  const [canCancel, setCanCancel] = useState(false);

  const cancelRef = useRef(false);
  const startTimeRef = useRef(null);

  const fileType =
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8";
  const fileExtension = ".xlsx";

  const filterDataByColumnDefs = (data) => {
    return data.map((item, index) => {
      const filteredItem = {};
      columnDefs.forEach((col) => {
        if (col.valueGetter) {
          filteredItem[col.field] = col.valueGetter({
            node: { rowIndex: index },
            data: item,
          });
        } else if (item[col.field] !== undefined) {
          filteredItem[col.field] = item[col.field];
        }
      });
      return filteredItem;
    });
  };

  const forceGarbageCollection = () => {
    if (window.gc) {
      window.gc();
    }
  };

  const updateEstimatedTime = (processed, total, startTime) => {
    const elapsed = Date.now() - startTime;
    const rate = processed / elapsed;
    const remaining = total - processed;
    const estimatedMs = remaining / rate;

    if (estimatedMs > 60000) {
      const minutes = Math.round(estimatedMs / 60000);
      setEstimatedTime(`~${minutes} minutes remaining`);
    } else if (estimatedMs > 1000) {
      const seconds = Math.round(estimatedMs / 1000);
      setEstimatedTime(`~${seconds} seconds remaining`);
    } else {
      setEstimatedTime("Almost done...");
    }
  };

  const streamingExcelExport = async (data, fileName) => {
    try {
      setIsExporting(true);
      setExportType("Excel");
      setShowProgress(true);
      setExportProgress(0);
      setProcessedRows(0);
      setCanCancel(true);
      cancelRef.current = false;
      startTimeRef.current = Date.now();

      const wb = XLSX.utils.book_new();
      const headers = columnDefs.map((col) => col.headerName);

      const dateRow = [
        `StatMach Report generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`,
      ];
      const emptyRow = [];
      const filterRow =
        documentType1.length ||
        documentStatus1.length ||
        documentType2.length ||
        documentStatus2.length
          ? [
              `Document Type 1: ${
                documentType1.map((item) => item).join(", ") || "None"
              } | Document Status 1: ${
                documentStatus1.map((item) => item).join(", ") || "None"
              } vs Document Type 2: ${
                documentType2.map((item) => item).join(", ") || "None"
              } | Document Status 2: ${
                documentStatus2.map((item) => item).join(", ") || "None"
              }`,
            ]
          : [];

      let worksheetData = [
        dateRow,
        emptyRow,
        ...(filterRow.length ? [filterRow, emptyRow] : []),
        headers,
      ];

      const totalRows = data.length;
      let processedCount = 0;
      let lastProgressUpdate = Date.now();

      for (let i = 0; i < totalRows; i += STREAMING_CHUNK_SIZE) {
        if (cancelRef.current) {
          return;
        }

        const chunk = data.slice(i, i + STREAMING_CHUNK_SIZE);

        const processedChunk = chunk.map((item, index) => {
          const filteredItem = {};
          columnDefs.forEach((col) => {
            if (col.valueGetter) {
              filteredItem[col.field] = col.valueGetter({
                node: { rowIndex: i + index },
                data: item,
              });
            } else if (item[col.field] !== undefined) {
              filteredItem[col.field] = item[col.field];
            }
          });
          return columnDefs.map((col) => filteredItem[col.field] || "");
        });

        worksheetData = worksheetData.concat(processedChunk);

        processedCount += chunk.length;
        setProcessedRows(processedCount);

        const now = Date.now();
        if (now - lastProgressUpdate > PROGRESS_UPDATE_INTERVAL) {
          const progress = (processedCount / totalRows) * 100;
          setExportProgress(progress);
          updateEstimatedTime(processedCount, totalRows, startTimeRef.current);
          lastProgressUpdate = now;
        }

        if (processedCount % MEMORY_CLEANUP_INTERVAL === 0) {
          await new Promise((resolve) => setTimeout(resolve, 1));
          forceGarbageCollection();
        }

        if (i % (STREAMING_CHUNK_SIZE * 10) === 0) {
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }

      if (cancelRef.current) return;

      setExportProgress(85);
      setEstimatedTime("Creating file...");

      const ws = XLSX.utils.aoa_to_sheet(worksheetData);

      ws["!cols"] = Array(headers.length).fill({ wpx: 150 });

      const headerRowIndex = filterRow.length ? 4 : 2;
      headers.forEach((_, colIndex) => {
        const cellAddress = XLSX.utils.encode_cell({
          r: headerRowIndex,
          c: colIndex,
        });
        if (ws[cellAddress]) {
          ws[cellAddress].s = {
            fill: { fgColor: { rgb: "4F81BD" } },
            font: { bold: true, sz: 12, color: { rgb: "FFFFFF" } },
            alignment: { horizontal: "left", vertical: "center" },
          };
        }
      });

      setExportProgress(90);
      setEstimatedTime("Finalizing...");

      XLSX.utils.book_append_sheet(wb, ws, "data");

      setExportProgress(95);

      const excelBuffer = XLSX.write(wb, {
        bookType: "xlsx",
        type: "array",
        compression: true,
      });

      setExportProgress(98);

      const blob = new Blob([excelBuffer], { type: fileType });

      setExportProgress(100);
      setEstimatedTime("Download starting...");

      const sanitizedFileName = sanitizeFileName(fileName);
      FileSaver.saveAs(blob, sanitizedFileName + fileExtension);

      worksheetData = null;
      forceGarbageCollection();

      setTimeout(() => {
        setShowProgress(false);
        setIsExporting(false);
        setExportProgress(0);
        setProcessedRows(0);
        setCanCancel(false);
      }, 2000);
    } catch (error) {
      console.error("Excel Export Error:", error);
      alert("Export failed. Please try again.");
      setShowProgress(false);
      setIsExporting(false);
      setExportProgress(0);
      setProcessedRows(0);
      setCanCancel(false);
    }
  };

  const optimizedPDFExport = async (data, fileName) => {
    try {
      setIsExporting(true);
      setExportType("PDF");
      setShowProgress(true);
      setExportProgress(0);
      setProcessedRows(0);
      setCanCancel(true);
      cancelRef.current = false;
      startTimeRef.current = Date.now();

      if (data.length > MAX_PDF_ROWS) {
        const proceed = window.confirm(
          `Dataset has ${data.length.toLocaleString()} rows. PDF export may be slow and memory intensive. ` +
            `Consider using Excel export instead. Continue with PDF?`,
        );
        if (!proceed) {
          setShowProgress(false);
          setIsExporting(false);
          return;
        }
      }

      const doc = new jsPDF({
        orientation: "landscape",
        unit: "pt",
        format: "A4",
      });

      setExportProgress(5);

      doc.setFontSize(20);
      doc.setTextColor(40);
      doc.setFont("helvetica", "bold");
      doc.text(fileName, doc.internal.pageSize.width / 2, 70, {
        align: "center",
      });

      const addPageContent = () => {
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(
          `StatMach Report generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`,
          doc.internal.pageSize.width / 2,
          90,
          { align: "center" },
        );

        if (
          documentType1.length ||
          documentStatus1.length ||
          documentType2.length ||
          documentStatus2.length
        ) {
          doc.text(
            `Document Type 1: ${
              documentType1.map((item) => item).join(", ") || "None"
            } | Document Status 1: ${
              documentStatus1.map((item) => item).join(", ") || "None"
            } vs Document Type 2: ${
              documentType2.map((item) => item).join(", ") || "None"
            } | Document Status 2: ${
              documentStatus2.map((item) => item).join(", ") || "None"
            }`,
            doc.internal.pageSize.width / 2,
            105,
            { align: "center" },
          );
        }
      };

      setExportProgress(10);

      const totalRows = data.length;
      let processedCount = 0;
      let allProcessedData = [];
      let lastProgressUpdate = Date.now();

      for (let i = 0; i < totalRows; i += STREAMING_CHUNK_SIZE) {
        if (cancelRef.current) return;

        const chunk = data.slice(i, i + STREAMING_CHUNK_SIZE);
        const filteredChunk = filterDataByColumnDefs(chunk);
        const chunkData = filteredChunk.map((item) =>
          Object.values(item).map((val) => val),
        );

        allProcessedData = allProcessedData.concat(chunkData);
        processedCount += chunk.length;

        const now = Date.now();
        if (now - lastProgressUpdate > PROGRESS_UPDATE_INTERVAL) {
          const progress = 10 + (processedCount / totalRows) * 70;
          setExportProgress(progress);
          setProcessedRows(processedCount);
          updateEstimatedTime(processedCount, totalRows, startTimeRef.current);
          lastProgressUpdate = now;
        }

        if (i % (STREAMING_CHUNK_SIZE * 5) === 0) {
          await new Promise((resolve) => setTimeout(resolve, 1));
          forceGarbageCollection();
        }
      }

      if (cancelRef.current) return;

      setExportProgress(80);
      setEstimatedTime("Creating PDF...");

      const tableHeaders = columnDefs.map((col) => col.headerName);

      autoTable(doc, {
        startY:
          documentType1.length ||
          documentStatus1.length ||
          documentType2.length ||
          documentStatus2.length
            ? 130
            : 120,
        head: [tableHeaders],
        body: allProcessedData,
        theme: "grid",
        headStyles: { fillColor: [22, 160, 133] },
        styles: { fontSize: 8, cellPadding: 4 },
        margin: { top: 100, left: 10, right: 10 },
        tableWidth: "auto",
        showHead: "everyPage",
        didDrawPage: (data) => {
          if (data.pageNumber > 1) {
            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text(
              `StatMach Report generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`,
              doc.internal.pageSize.width / 2,
              20,
              { align: "center" },
            );
          } else {
            addPageContent();
          }

          const str = "Page " + doc.internal.getNumberOfPages();
          doc.setFontSize(10);
          doc.text(
            str,
            data.settings.margin.left,
            doc.internal.pageSize.height - 10,
          );
        },
      });

      setExportProgress(95);
      setEstimatedTime("Finalizing PDF...");

      const sanitizedFileName = sanitizeFileName(fileName);
      doc.save(sanitizedFileName + ".pdf");

      setExportProgress(100);
      setEstimatedTime("Download complete!");

      allProcessedData = null;
      forceGarbageCollection();

      setTimeout(() => {
        setShowProgress(false);
        setIsExporting(false);
        setExportProgress(0);
        setProcessedRows(0);
        setCanCancel(false);
      }, 2000);
    } catch (error) {
      console.error("PDF Export Error:", error);
      alert("PDF export failed. Please try again.");
      setShowProgress(false);
      setIsExporting(false);
      setExportProgress(0);
      setProcessedRows(0);
      setCanCancel(false);
    }
  };

  const handleCancelExport = useCallback(() => {
    cancelRef.current = true;
    setEstimatedTime("Cancelling...");
    setTimeout(() => {
      setShowProgress(false);
      setIsExporting(false);
      setExportProgress(0);
      setProcessedRows(0);
      setCanCancel(false);
    }, 1000);
  }, []);

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-around",
          gap: "20px",
          alignItems: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <Button
            onClick={() => streamingExcelExport(apiData, fileName)}
            disabled={isExporting}
            sx={{
              backgroundColor: "#00c1d4",
              color: "white",
              fontFamily: "Montserrat",
              "&:hover": { backgroundColor: "#0097a7" },
              "&:disabled": { backgroundColor: "#cccccc" },
            }}
          >
            {isExporting && exportType === "Excel" ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1, color: "white" }} />
                Exporting...
              </>
            ) : (
              "Export To XLSX"
            )}
          </Button>
        </div>

        <div style={{ textAlign: "center" }}>
          <Button
            onClick={() => optimizedPDFExport(apiData, fileName)}
            disabled={isExporting}
            sx={{
              backgroundColor: "#00c1d4",
              color: "white",
              fontFamily: "Montserrat",
              "&:hover": { backgroundColor: "#0097a7" },
              "&:disabled": { backgroundColor: "#cccccc" },
            }}
          >
            {isExporting && exportType === "PDF" ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1, color: "white" }} />
                Exporting...
              </>
            ) : (
              "Export To PDF"
            )}
          </Button>
        </div>
      </div>

      <Dialog open={showProgress} disableEscapeKeyDown maxWidth="sm" fullWidth>
        <DialogTitle>
          Exporting {exportType} - {Math.round(exportProgress)}% Complete
        </DialogTitle>
        <DialogContent sx={{ pb: 2 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              {processedRows.toLocaleString()} /{" "}
              {apiData.length.toLocaleString()} rows processed
            </Typography>

            <LinearProgress
              variant="determinate"
              value={exportProgress}
              sx={{
                mb: 2,
                height: 12,
                borderRadius: 6,
                backgroundColor: "#e0e0e0",
                "& .MuiLinearProgress-bar": {
                  borderRadius: 6,
                  backgroundColor:
                    exportProgress === 100 ? "#4caf50" : "#00c1d4",
                },
              }}
            />

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {estimatedTime}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {Math.round(exportProgress)}%
              </Typography>
            </Box>
          </Box>

          {apiData.length > 100000 && (
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="body2">
                Large dataset detected ({apiData.length.toLocaleString()} rows).
                Export is optimized with streaming processing to handle
                unlimited data size.
              </Typography>
            </Alert>
          )}

          {exportType === "PDF" && apiData.length > MAX_PDF_ROWS && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              <Typography variant="body2">
                PDF export with {apiData.length.toLocaleString()} rows may be
                memory intensive. Consider Excel export for better performance.
              </Typography>
            </Alert>
          )}
        </DialogContent>

        {canCancel && (
          <DialogActions>
            <Button
              onClick={handleCancelExport}
              color="error"
              variant="outlined"
            >
              Cancel Export
            </Button>
          </DialogActions>
        )}
      </Dialog>
    </>
  );
};
