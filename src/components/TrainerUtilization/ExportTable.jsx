import { 
  Button,
  Box,
} from "@mui/material";
import { Download } from "@mui/icons-material";
import * as XLSX from 'xlsx-js-style';
import jsPDF from 'jspdf';
import { autoTable } from 'jspdf-autotable'; // Correct named import

const ExportTable = ({ tableData }) => {

  // Export to Excel
  const exportToExcel = () => {
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    
    // Create empty worksheet
    const worksheet = XLSX.utils.aoa_to_sheet([]);
    
    // Column widths
    const wscols = [
      { wch: 10 }, // ID
      { wch: 25 }, // Name
      { wch: 8 },  // Base
      { wch: 8 },  // Fleet
      { wch: 8 },  // Type
      { wch: 20 },  // FunctionCode
      { wch: 8 },  // SIM
      { wch: 8 },  // FLT
      { wch: 10 }, // Total
      { wch: 10 }, // Critical
      { wch: 12 }, // Non Critical
      { wch: 10 }, // Total
      { wch: 12 }, // Total Hours
      { wch: 8 },  // DH
    ];
    worksheet['!cols'] = wscols;
    
    // Create section headers
    XLSX.utils.sheet_add_aoa(worksheet, [
      ['Basic Information', '', '', '', '', '', 'Trg Hours', '', '', 'Non-Trg Hours', '', '', 'Total Hours', 'DH']
    ], { origin: 'A1' });
    
    // Add column headers
    XLSX.utils.sheet_add_aoa(worksheet, [
      ['ID', 'Name', 'Base', 'Fleet', 'Type', 'FunctionCode', 'SIM', 'FLT', 'Total', 'Critical', 'Non Critical', 'Total', 'Total Hours', 'DH']
    ], { origin: 'A2' });
    
    // Merge cells for section headers
    worksheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },  // Basic Information (A1:F1)
      { s: { r: 0, c: 6 }, e: { r: 0, c: 8 } },  // Trg Hours (G1:I1)
      { s: { r: 0, c: 9 }, e: { r: 0, c: 11 } }, // Non-Trg Hours (J1:L1)
      { s: { r: 0, c: 12 }, e: { r: 0, c: 12 } }, // Total Hours (M1)
      { s: { r: 0, c: 13 }, e: { r: 0, c: 13 } }, // DH (N1)
    ];

    // Style section headers with specific colors
    const headerColors = {
      'Basic Information': 'F5F5F5', // Light gray
      'Trg Hours': 'B8CCE4',        // Light blue
      'Non-Trg Hours': 'E6B8B7',    // Light pink
      'Total Hours': 'C5E0B3',      // Light green
      'DH': 'E4D9F2'                // Light purple
    };

    // Apply section header colors
    ['A1:F1', 'G1:I1', 'J1:L1', 'M1', 'N1'].forEach((range, index) => {
      const [start, end] = range.split(':');
      const endCell = end || start;
      for (let col = XLSX.utils.decode_col(start[0]); col <= XLSX.utils.decode_col(endCell[0]); col++) {
        const cell = worksheet[XLSX.utils.encode_cell({ r: 0, c: col })];
        if (cell) {
          cell.s = {
            fill: { patternType: 'solid', fgColor: { rgb: Object.values(headerColors)[index] } },
            font: { bold: true, color: { rgb: "000000" } },
            alignment: { horizontal: "center", vertical: "center" },
            border: {
              top: { style: "thin", color: { rgb: "000000" } },
              bottom: { style: "thin", color: { rgb: "000000" } },
              left: { style: "thin", color: { rgb: "000000" } },
              right: { style: "thin", color: { rgb: "000000" } }
            }
          };
        }
      }
    });
    
    // Add data
    const data = tableData.map(row => [
      row.ID,
      row.Name,
      row.Base,
      row.FleetType,
      row.TrainerType,
      row.FunctionCode,
      row.SIMHours,
      row.FLTHours,
      row.TotalTrg,
      row.CrtclHours,
      row.NonCrtclHours,
      row.TotalNonTrg,
      row.TotalHours,
      row.DH
    ]);
    
    XLSX.utils.sheet_add_aoa(worksheet, data, { origin: 'A3' });
    
    // Define styles
    worksheet['!rows'] = [
      { hpt: 25 },  // Section header row height
      { hpt: 25 }   // Column header row height
    ];
    
    // Get the range of all cells
    const range = XLSX.utils.decode_range(worksheet['!ref']);
    
    // Style section headers (row 1)
    for (let c = 0; c <= 13; c++) {
      const cell = worksheet[XLSX.utils.encode_cell({ r: 0, c })];
      if (cell) {
        let bgColor = 'F5F5F5'; // Default light gray
        
        // Apply section header colors
        if (c <= 5) bgColor = 'F5F5F5';              // Basic Information - Light gray
        else if (c <= 8) bgColor = 'B8CCE4';         // Trg Hours - Light blue
        else if (c <= 11) bgColor = 'E6B8B7';        // Non-Trg Hours - Light pink
        else if (c === 12) bgColor = 'C5E0B3';       // Total Hours - Light green
        else if (c === 13) bgColor = 'E4D9F2';       // DH - Light purple
        
        cell.s = {
          fill: { patternType: 'solid', fgColor: { rgb: bgColor } },
          font: { bold: true, color: { rgb: "000000" } },
          alignment: { horizontal: "center", vertical: "center" },
          border: {
            top: { style: "thin" },
            bottom: { style: "thin" },
            left: { style: "thin" },
            right: { style: "thin" }
          }
        };
      }
    }
    
    // Style column headers (row 2)
    for (let c = 0; c <= 13; c++) {
      const cell = worksheet[XLSX.utils.encode_cell({ r: 1, c })];
      if (cell) {
        cell.s = {
          fill: { patternType: 'solid', fgColor: { rgb: "FF7B57" } },
          font: { bold: true, color: { rgb: "FFFFFF" } },
          alignment: { horizontal: "center", vertical: "center" },
          border: {
            top: { style: "thin" },
            bottom: { style: "thin" },
            left: { style: "thin" },
            right: { style: "thin" }
          }
        };
      }
    }
    
    // Style data rows
    for (let r = 2; r <= range.e.r; r++) {
      for (let c = 0; c <= range.e.c; c++) {
        const cell = worksheet[XLSX.utils.encode_cell({ r, c })];
        if (cell) {
          let bgColor = 'FFFFFF'; // Default white
          
          // Apply column group colors
          if (c <= 5) bgColor = 'F5F5F5';              // Basic Information - Light gray
          else if (c <= 8) bgColor = 'B8CCE4';         // Trg Hours - Light blue
          else if (c <= 11) bgColor = 'E6B8B7';        // Non-Trg Hours - Light pink
          else if (c === 12) bgColor = 'C5E0B3';       // Total Hours - Light green
          else if (c === 13) bgColor = 'E4D9F2';       // DH - Light purple
          
          cell.s = {
            fill: { 
              patternType: 'solid', 
              fgColor: { rgb: bgColor }
            },
            alignment: { horizontal: (c === 1) ? "left" : "center" },
            border: {
              top: { style: "thin", color: { rgb: "D3D3D3" } },
              bottom: { style: "thin", color: { rgb: "D3D3D3" } },
              left: { style: "thin", color: { rgb: "D3D3D3" } },
              right: { style: "thin", color: { rgb: "D3D3D3" } }
            },
            font: { 
              color: { rgb: "000000" },
              bold: (c === 8 || c === 11 || c === 12) // Make Total columns bold
            }
          };
        }
      }
    }
    
    // Add the sheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Training Report");
    
    // Save the file
    XLSX.writeFile(workbook, "training_report.xlsx", {
      cellStyles: true,
      bookSST: true
    });
  };

  // Export to PDF
  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      
      // Define the columns
      const columns = [
        { header: 'ID', dataKey: 'ID' },
        { header: 'Name', dataKey: 'Name' },
        { header: 'Base', dataKey: 'Base' },
        { header: 'Fleet', dataKey: 'FleetType' },
        { header: 'Type', dataKey: 'TrainerType' },
        { header: 'FunctionCode', dataKey: 'FunctionCode' },
        { header: 'SIM', dataKey: 'SIMHours' },
        { header: 'FLT', dataKey: 'FLTHours' },
        { header: 'Total', dataKey: 'TotalTrg' },
        { header: 'Critical', dataKey: 'CrtclHours' },
        { header: 'Non Critical', dataKey: 'NonCrtclHours' },
        { header: 'Total', dataKey: 'TotalNonTrg' },
        { header: 'Total Hours', dataKey: 'TotalHours' },
        { header: 'DH', dataKey: 'DH' }
      ];
      
      // Create section headers
      const headers = [
        [
          { content: 'Basic Information', colSpan: 6, styles: { fillColor: [245, 245, 245], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' } },
          { content: 'Trg Hours', colSpan: 3, styles: { fillColor: [184, 204, 228], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' } },
          { content: 'Non-Trg Hours', colSpan: 3, styles: { fillColor: [230, 184, 183], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' } },
          { content: 'Total Hours', colSpan: 1, styles: { fillColor: [197, 224, 179], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' } },
          { content: 'DH', colSpan: 1, styles: { fillColor: [228, 217, 242], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' } }
        ]
      ];
      
      // Style configuration
      const tableStyles = {
        headStyles: {
          fillColor: [255, 123, 87],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          halign: 'center'
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245]
        },
        columnStyles: {
          0: { cellWidth: 18, halign: 'center' }, // ID
          1: { cellWidth: 30, halign: 'left' },   // Name
          2: { cellWidth: 10, halign: 'center' }, // Base
          3: { cellWidth: 10, halign: 'center' }, // Fleet
          4: { cellWidth: 10, halign: 'center' }, // Type
          5: { cellWidth: 10, halign: 'center' }, // FunctionCode
          6: { halign: 'center' }, // SIM
          7: { halign: 'center' }, // FLT
          8: { halign: 'center' }, // Total
          9: { halign: 'center' }, // Critical
          10: { halign: 'center' }, // Non Critical
          11: { halign: 'center' }, // Total
          12: { halign: 'center' }, // Total Hours
          13: { halign: 'center' }  // DH
        },
        theme: 'grid'
      };

      // Add title
      doc.setFontSize(16);
      doc.text("Training Report", 14, 15);
      
      // Generate the table
      autoTable(doc, {
        head: headers.concat([columns.map(col => col.header)]),
        body: tableData.map(row => columns.map(col => row[col.dataKey])),
        startY: 25,
        headStyles: tableStyles.headStyles,
        alternateRowStyles: tableStyles.alternateRowStyles,
        columnStyles: tableStyles.columnStyles,
        theme: tableStyles.theme
      });
      
      // Save the PDF
      doc.save("Training_report.pdf");
    } catch (error) {
      console.error("Error exporting to PDF:", error);
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: "end", gap: 1 }}>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Download sx={{ fontSize: '1rem' }} />}
        onClick={exportToExcel}
        sx={{ display: 'flex', alignItems: 'center', textTransform: 'none', backgroundColor: "#00c1d4", color: "#fff", '&:hover': { backgroundColor: "#00AABD" } }}
      >
        Excel
      </Button>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Download sx={{ fontSize: '1rem' }} />}
        onClick={exportToPDF}
        sx={{ display: 'flex', alignItems: 'center', textTransform: 'none', backgroundColor: "#00c1d4", color: "#fff", '&:hover': { backgroundColor: "#00AABD" } }}
      >
        PDF
      </Button>
    </Box>
  );
};

export default ExportTable;