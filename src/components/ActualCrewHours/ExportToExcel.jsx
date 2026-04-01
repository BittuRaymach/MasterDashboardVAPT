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

const hexToRgb = (hex) => {
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return [r, g, b];
};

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

  const getColumnGroup = (colIndex) => {
    // Column Order:
    // 0: ID, 1: Name, 2: Fleet, 3: Rank, 4: Base, 5: Status
    // 6: DHHours, 7: DHHoursTilDate (NEW)
    // 8-10: Published (SIM, FLT, Total)
    // 11-13: Actual Till Date (SIM, FLT, Total)
    // 14-16: Actualized (SIM, FLT, Total)
    // 17: Variance

    if (colIndex >= 0 && colIndex <= 5) return "default";
    if (colIndex >= 6 && colIndex <= 7) return "deadhead"; // New DH Columns
    if (colIndex >= 8 && colIndex <= 10) return "published";
    if (colIndex >= 11 && colIndex <= 13) return "actualTillDate";
    if (colIndex >= 14 && colIndex <= 16) return "actualized";
    if (colIndex === 17) return "variance";
    return "default";
  };

  const getFillColor = (group, isHeader = false) => {
    const colors = {
      default: isHeader ? "C71B27" : "FFFFFF", // Red header, white data
      deadhead: isHeader ? "E0E0E0" : "F5F5F5", // Grey header, light grey data
      published: isHeader ? "FFA500" : "FFF2CC", // Orange header, light orange data
      actualTillDate: isHeader ? "ADD8E6" : "DDEBF7", // Light blue header, lighter blue data
      actualized: isHeader ? "90EE90" : "D9EAD3", // Light green header, lighter green data
      variance: isHeader ? "DDA0DD" : "EAD1DC", // Plum header, light plum data
    };
    return colors[group] || "FFFFFF";
  };

  const getFillColorForPDF = (group, isHeader = false) => {
    const hex = getFillColor(group, isHeader);
    return hexToRgb(hex);
  };

  const colWidths = [
    { wch: 15 }, // 0: ID
    { wch: 35 }, // 1: Name
    { wch: 7 }, // 2: Fleet
    { wch: 7 }, // 3: Rank
    { wch: 7 }, // 4: Base
    { wch: 18 }, // 5: Status
    { wch: 12 }, // 6: DHHours
    { wch: 12 }, // 7: DHHoursTilDate
    { wch: 12 }, // 8: Published SIM
    { wch: 12 }, // 9: Published FLT
    { wch: 15 }, // 10: Published Total
    { wch: 12 }, // 11: ActualTillDate SIM
    { wch: 12 }, // 12: ActualTillDate FLT
    { wch: 15 }, // 13: ActualTillDate Total
    { wch: 12 }, // 14: Actualized SIM
    { wch: 12 }, // 15: Actualized FLT
    { wch: 15 }, // 16: Actualized Total
    { wch: 30 }, // 17: Variance
  ];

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

      let initialData = [dateRow, emptyRow];
      if (filterRow.length) {
        initialData = initialData.concat([filterRow, emptyRow]);
      }

      // FIXED: Updated indices for group headers to match new column positions
      // Published starts at index 8
      const groupRow = new Array(columnDefs.length).fill("");
      groupRow[8] = "Published (Whole Month)";
      groupRow[11] = "Actual Till Date";
      groupRow[14] = "Actualized (Till End of Month)";
      groupRow[17] = "Variance";

      const groupRowIndex = initialData.length;
      initialData.push(groupRow);

      const subHeaderRow = headers;
      const subHeaderIndex = initialData.length;
      initialData.push(subHeaderRow);

      let worksheetData = initialData;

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

      ws["!cols"] = colWidths;

      // FIXED: Updated merge ranges to match new column positions
      ws["!merges"] = [
        { s: { r: groupRowIndex, c: 8 }, e: { r: groupRowIndex, c: 10 } }, // Published
        { s: { r: groupRowIndex, c: 11 }, e: { r: groupRowIndex, c: 13 } }, // Actual Till Date
        { s: { r: groupRowIndex, c: 14 }, e: { r: groupRowIndex, c: 16 } }, // Actualized
      ];

      const numCols = columnDefs.length;
      const borderStyle = {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } },
      };

      // Style subheader row
      for (let c = 0; c < numCols; c++) {
        const cellAddress = XLSX.utils.encode_cell({ r: subHeaderIndex, c });
        if (ws[cellAddress]) {
          const group = getColumnGroup(c);
          const fillColor = getFillColor(group, true);
          const textColor = group === "default" ? "FFFFFF" : "000000";
          ws[cellAddress].s = {
            fill: { fgColor: { rgb: fillColor } },
            font: { bold: true, sz: 11, color: { rgb: textColor } },
            alignment: {
              horizontal: columnDefs[c].type === "number" ? "center" : "left",
              vertical: "center",
            },
            border: borderStyle,
          };
        }
      }

      // Style group row starting cells
      const groupConfigs = [
        { startCol: 8, group: "published", text: "Published (Whole Month)" },
        { startCol: 11, group: "actualTillDate", text: "Actual Till Date" },
        {
          startCol: 14,
          group: "actualized",
          text: "Actualized (Till End of Month)",
        },
        { startCol: 17, group: "variance", text: "Variance" },
      ];
      groupConfigs.forEach(({ startCol, group }) => {
        const cellAddress = XLSX.utils.encode_cell({
          r: groupRowIndex,
          c: startCol,
        });
        if (ws[cellAddress]) {
          const fillColor = getFillColor(group, true);
          const textColor = group === "default" ? "FFFFFF" : "000000";
          ws[cellAddress].s = {
            fill: { fgColor: { rgb: fillColor } },
            font: { bold: true, sz: 12, color: { rgb: textColor } },
            alignment: { horizontal: "center", vertical: "center" },
            border: borderStyle,
          };
        }
      });

      // Style data rows based on column
      const range = XLSX.utils.decode_range(ws["!ref"]);
      for (let R = subHeaderIndex + 1; R <= range.e.r; ++R) {
        for (let C = 0; C < numCols; ++C) {
          const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
          if (ws[cellAddress]) {
            const group = getColumnGroup(C);
            const fillColor = getFillColor(group, false);
            const fmt = columnDefs[C].type === "number" ? "#,##0.00" : "@";
            ws[cellAddress].s = {
              fill: { fgColor: { rgb: fillColor } },
              font: { sz: 10, color: { rgb: "000000" } },
              alignment: {
                horizontal: columnDefs[C].type === "number" ? "center" : "left",
                vertical: "center",
              },
              numFmt: fmt,
              border: borderStyle,
            };
          }
        }
      }

      setExportProgress(90);
      setEstimatedTime("Finalizing...");

      XLSX.utils.book_append_sheet(wb, ws, "Crew Hours");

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
          Object.values(item).map((val) => val || ""),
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

      const tableHeaders = columnDefs.map((col) => col.headerName || "");

      // FIXED: Updated indices for group row in PDF
      const groupRowForPDF = new Array(columnDefs.length).fill("");
      groupRowForPDF[8] = "Published (Whole Month)";
      groupRowForPDF[11] = "Actual Till Date";
      groupRowForPDF[14] = "Actualized (Till End of Month)";
      groupRowForPDF[17] = "Variance";

      const columnStyles = {};
      columnDefs.forEach((col, index) => {
        const group = getColumnGroup(index);
        let fillColor = [255, 255, 255];
        let halign = "center";

        if (group === "deadhead") {
          fillColor = hexToRgb("F5F5F5");
          halign = col.type === "number" ? "center" : "left";
        } else if (group === "published") {
          fillColor = hexToRgb("FFF2CC");
          halign = col.type === "number" ? "center" : "left";
        } else if (group === "actualTillDate") {
          fillColor = hexToRgb("DDEBF7");
          halign = col.type === "number" ? "center" : "left";
        } else if (group === "actualized") {
          fillColor = hexToRgb("D9EAD3");
          halign = col.type === "number" ? "center" : "left";
        } else if (group === "variance") {
          fillColor = hexToRgb("EAD1DC");
          halign = col.type === "number" ? "center" : "left";
        } else if (col.type === "number") {
          halign = "center";
        }
        columnStyles[index] = { fillColor, halign };
      });

      autoTable(doc, {
        startY:
          documentType1.length ||
          documentStatus1.length ||
          documentType2.length ||
          documentStatus2.length
            ? 130
            : 120,
        head: [groupRowForPDF, tableHeaders],
        body: allProcessedData,
        theme: "grid",
        headStyles: {
          fillColor: [255, 255, 255],
          textColor: [0, 0, 0],
          fontSize: 9,
          fontStyle: "normal",
        },
        bodyStyles: { fontSize: 8 },
        columnStyles,
        styles: {
          fontSize: 8,
          cellPadding: 4,
          lineColor: [0, 0, 0],
          lineWidth: 0.1,
        },
        margin: { top: 100, left: 10, right: 10 },
        tableWidth: "auto",
        showHead: "everyPage",
        didParseCell: (data) => {
          if (data.section === "head") {
            const rowIdx = data.row.index;
            const colIdx = data.column.index;
            const group = getColumnGroup(colIdx);
            if (rowIdx === 0) {
              // FIXED: Check for correct indices 8, 11, 14, 17
              if ([8, 11, 14, 17].includes(colIdx)) {
                data.cell.styles.halign = "center";
                data.cell.styles.fontStyle = "bold";
                data.cell.styles.fontSize = 10;
                let colSpan = 1;
                if (colIdx === 8) colSpan = 3;
                else if (colIdx === 11) colSpan = 3;
                else if (colIdx === 14) colSpan = 3;
                data.cell.colSpan = colSpan;
                const fillRgb = getFillColorForPDF(group, true);
                data.cell.styles.fillColor = fillRgb;
                data.cell.styles.textColor =
                  group === "default" ? [255, 255, 255] : [0, 0, 0];
              } else {
                data.cell.styles.fillColor = [255, 255, 255];
                data.cell.text = "";
              }
            } else if (rowIdx === 1) {
              const fillRgb = getFillColorForPDF(group, true);
              data.cell.styles.fillColor = fillRgb;
              data.cell.styles.textColor =
                group === "default" ? [255, 255, 255] : [0, 0, 0];
              data.cell.styles.fontStyle = "bold";
              data.cell.styles.fontSize = 9;
              data.cell.styles.halign = columnStyles[colIdx]?.halign || "left";
            }
          }
        },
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
