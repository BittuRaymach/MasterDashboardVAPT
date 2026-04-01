import { Button, Box } from "@mui/material";
import { Download } from "@mui/icons-material";
import * as XLSX from "xlsx-js-style";

const ExportTable = ({
  tableData,
  columns,
  fileName = "Export",
  sectionHeaders,
  dialogSubtitle,
  activeTab, // Add this prop
}) => {
  // Export to Excel
  const exportToExcel = () => {
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet([]);

    // Set column widths
    const wscols = columns.map((col) => ({ wch: col.width || 15 }));
    worksheet["!cols"] = wscols;

    // Add report title in first row
    const reportTitle = `StatMach Report ${
      fileName ? `- ${dialogSubtitle}` : ""
    }`;
    XLSX.utils.sheet_add_aoa(worksheet, [[reportTitle]], { origin: "A1" });

    // Add current date and time in second row
    const currentDateTime = new Date().toLocaleString();
    XLSX.utils.sheet_add_aoa(
      worksheet,
      [[`Generated on: ${currentDateTime}`]],
      { origin: "A2" }
    );

    // Merge cells for title and date
    worksheet["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: columns.length - 1 } }, // Title row
      { s: { r: 1, c: 0 }, e: { r: 1, c: columns.length - 1 } }, // Date row
    ];

    // Style title and date rows
    const titleCell = worksheet[XLSX.utils.encode_cell({ r: 0, c: 0 })];
    if (titleCell) {
      titleCell.s = {
        fill: { patternType: "solid", fgColor: { rgb: "3f51b5" } },
        font: { bold: true, color: { rgb: "FFFFFF" }, sz: 14 },
        alignment: { horizontal: "center", vertical: "center" },
      };
    }

    const dateCell = worksheet[XLSX.utils.encode_cell({ r: 1, c: 0 })];
    if (dateCell) {
      dateCell.s = {
        fill: { patternType: "solid", fgColor: { rgb: "5c6bc0" } },
        font: { color: { rgb: "FFFFFF" }, sz: 10 },
        alignment: { horizontal: "center", vertical: "center" },
      };
    }

    // Add section headers if provided (now starting at row 3)
    if (sectionHeaders && sectionHeaders.length > 0) {
      const sectionHeaderRow = [];
      sectionHeaders.forEach((section) => {
        for (let i = 0; i < section.from; i++) {
          if (sectionHeaderRow.length <= i) sectionHeaderRow.push("");
        }
        sectionHeaderRow[section.from] = section.title;
      });

      XLSX.utils.sheet_add_aoa(worksheet, [sectionHeaderRow], { origin: "A3" });

      // Add section header merges to existing merges
      const sectionMerges = sectionHeaders.map((section) => ({
        s: { r: 2, c: section.from }, // Row index 2 (3rd row)
        e: { r: 2, c: section.to },
      }));
      worksheet["!merges"] = [...worksheet["!merges"], ...sectionMerges];

      sectionHeaders.forEach((section) => {
        const cell =
          worksheet[XLSX.utils.encode_cell({ r: 2, c: section.from })];
        if (cell) {
          cell.s = {
            fill: { patternType: "solid", fgColor: { rgb: section.color } },
            font: { bold: true, color: { rgb: "000000" } },
            alignment: { horizontal: "center", vertical: "center" },
            border: {
              top: { style: "thin", color: { rgb: "000000" } },
              bottom: { style: "thin", color: { rgb: "000000" } },
              left: { style: "thin", color: { rgb: "000000" } },
              right: { style: "thin", color: { rgb: "000000" } },
            },
          };
        }
      });
    }

    // Add column headers (now starting at row 4 if section headers exist, row 3 otherwise)
    const headerRow = columns.map((col) => col.headerName);
    const headerOrigin = sectionHeaders ? "A4" : "A3";
    XLSX.utils.sheet_add_aoa(worksheet, [headerRow], { origin: headerOrigin });

    // Style column headers
    const headerRowIndex = sectionHeaders ? 3 : 2;
    for (let c = 0; c < columns.length; c++) {
      const cell = worksheet[XLSX.utils.encode_cell({ r: headerRowIndex, c })];
      if (cell) {
        cell.s = {
          fill: { patternType: "solid", fgColor: { rgb: "FF7B57" } },
          font: { bold: true, color: { rgb: "FFFFFF" } },
          alignment: { horizontal: "center", vertical: "center" },
          border: {
            top: { style: "thin" },
            bottom: { style: "thin" },
            left: { style: "thin" },
            right: { style: "thin" },
          },
        };
      }
    }

    // Add data (now starting at row 5 if section headers exist, row 4 otherwise)
    const data = tableData.map((row) =>
      columns.map((col) => row[col.field] || "-")
    );

    const dataOrigin = sectionHeaders ? "A5" : "A4";
    XLSX.utils.sheet_add_aoa(worksheet, data, { origin: dataOrigin });

    // Style data rows with alternating cyan and gray
    const dataStartRow = sectionHeaders ? 4 : 3;
    for (let r = dataStartRow; r < dataStartRow + data.length; r++) {
      const isEvenRow = (r - dataStartRow) % 2 === 0;
      const rowColor = isEvenRow ? "E0F7FA" : "F5F5F5";
      for (let c = 0; c < columns.length; c++) {
        const cell = worksheet[XLSX.utils.encode_cell({ r, c })];
        if (cell) {
          cell.s = {
            fill: {
              patternType: "solid",
              fgColor: { rgb: rowColor },
            },
            alignment: {
              horizontal: c === 1 ? "left" : "center",
            },
            border: {
              top: { style: "thin", color: { rgb: "D3D3D3" } },
              bottom: { style: "thin", color: { rgb: "D3D3D3" } },
              left: { style: "thin", color: { rgb: "D3D3D3" } },
              right: { style: "thin", color: { rgb: "D3D3D3" } },
            },
            font: {
              color: { rgb: "000000" },
              bold: columns[c].bold || false,
            },
          };
        }
      }
    }

    // Add the sheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

    // Format the active tab name for the filename
    const formattedTabName = activeTab
      ? activeTab.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
      : "";

    // Create the filename with the active tab name
    const baseFileName = dialogSubtitle || fileName || "Export";
    const fullFileName = formattedTabName
      ? `${baseFileName} - ${formattedTabName}`
      : baseFileName;

    // Save the file
    XLSX.writeFile(workbook, `${fullFileName}.xlsx`, {
      cellStyles: true,
      bookSST: true,
    });
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "end", gap: 1 }}>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Download sx={{ fontSize: "1rem" }} />}
        onClick={exportToExcel}
        sx={{
          display: "flex",
          alignItems: "center",
          textTransform: "none",
          backgroundColor: "#00c1d4",
          px: 2,
          py: 1,
          borderRadius: 2,
          color: "#fff",
          "&:hover": { backgroundColor: "#00AABD" },
        }}
      >
        Excel
      </Button>
    </Box>
  );
};

export default ExportTable;
