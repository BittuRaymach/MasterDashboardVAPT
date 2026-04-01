import * as XLSX from 'xlsx-js-style';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Utility function to sanitize HTML content
const sanitizeHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// Utility function to validate email format
const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Utility function to validate and sanitize image URL
const validateImageUrl = (url) => {
  if (!url) return '';
  try {
    const urlObj = new URL(url);
    // Only allow images from the same origin or trusted domains
    if (urlObj.origin !== window.location.origin) {
      console.warn('External image source detected:', urlObj.origin);
      // In production, you might want to return a default image or empty string
      return url; // For now, we'll allow it but log a warning
    }
    return url;
  } catch (e) {
    console.warn('Error validating image URL:', e);
    console.error('Invalid image URL:', url);
    return '';
  }
};

export const handleDownload = async ({
  type,
  filteredData,
  selectedColumns,
  filters,
  exportSettings,
  headerImage,
  emailInput,
  setSnackbar,
  setLoading,
  setDownloadOpen,
}) => {
  try {
    setLoading(true);
    if (!filteredData || !filteredData.length) {
      throw new Error('No data available to export');
    }

    // Validate inputs
    if (!selectedColumns || !selectedColumns.length) {
      throw new Error('No columns selected for export');
    }

    // Sanitize and prepare export data
    const exportData = filteredData.map((row) => {
      const sanitizedRow = {};
      selectedColumns.forEach((col) => {
        // Sanitize each cell value to prevent XSS
        sanitizedRow[col] = sanitizeHtml(row[col]);
      });
      return sanitizedRow;
    });

    // Sanitize filename
    const sanitizedFileName = (
      exportSettings.customFileName ||
      `HeadCount_Summary_${filters.MonthYear || 'report'}_${new Date().toISOString().slice(0, 10)}`
    )
      .replace(/[^\w\s-]/gi, '') // Remove special characters except hyphen and underscore
      .replace(/\s+/g, '_'); // Replace spaces with underscores

    let ws, wb, doc, printWindow;
    const wsStyles = {
      '!cols': selectedColumns.map(() => ({ wch: 20 })),
      '!rows': [{ hpt: 30 }],
      '!protect': { selectLockedCells: true },
    };
    let range;

    switch (type) {
      case 'excel': {
        ws = XLSX.utils.json_to_sheet(exportData);
        wb = XLSX.utils.book_new();

        // Header styling using xlsx-js-style
        range = XLSX.utils.decode_range(ws['!ref']);
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const address = XLSX.utils.encode_col(C) + '1';
          if (!ws[address]) continue;
          ws[address].s = {
            font: { bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '0097A7' } },
            alignment: { horizontal: 'center', vertical: 'center' },
          };
        }

        ws['!cols'] = wsStyles['!cols'];
        ws['!rows'] = wsStyles['!rows'];

        if (exportSettings.includeFooter) {
          XLSX.utils.sheet_add_aoa(
            ws,
            [
              [`Generated on: ${new Date().toLocaleString()}`, '', ''],
              ['Total Records:', exportData.length, ''],
              ['Filtered from:', filteredData.length, 'records'],
            ],
            { origin: -1 },
          );
        }

        XLSX.utils.book_append_sheet(wb, ws, 'Head Count Summary');
        XLSX.writeFile(wb, `${sanitizedFileName}.xlsx`);
        break;
      }

      case 'pdf': {
        doc = new jsPDF(
          exportSettings.orientation || 'portrait',
          'pt',
          exportSettings.paperSize || 'a4',
        );

        // Validate and add header image
        const validHeaderImage = validateImageUrl(headerImage);
        if (validHeaderImage) {
          try {
            doc.addImage(validHeaderImage, 'PNG', 20, 20, 100, 30, undefined, 'FAST');
          } catch (error) {
            console.error('Failed to add header image:', error);
          }
        }

        // Add header
        doc.setFillColor(0, 151, 167);
        doc.rect(0, 0, doc.internal.pageSize.width, 60, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(20);
        doc.text('Head Count Summary', 140, 35);
        doc.setFontSize(10);
        doc.text(
          `Generated on: ${new Date().toLocaleString()}`,
          doc.internal.pageSize.width - 200,
          35,
        );

        // Add watermark
        if (exportSettings.addWatermark) {
          doc.setTextColor(200, 200, 200);
          doc.setFontSize(60);
          doc.text(
            'CONFIDENTIAL',
            doc.internal.pageSize.width / 4,
            doc.internal.pageSize.height / 2,
            { angle: 45 },
          );
        }

        // Add table with sanitized data
        doc.autoTable({
          startY: 70,
          head: [selectedColumns.map((col) => sanitizeHtml(col.replace(/([A-Z])/g, ' $1').trim()))],
          body: exportData.map((row) => selectedColumns.map((col) => sanitizeHtml(row[col]))),
          styles: {
            fontSize: 9,
            cellPadding: 3,
            fontFamily: 'Montserrat',
            overflow: 'linebreak',
          },
          headStyles: {
            fillColor: [248, 90, 62],
            textColor: [255, 255, 255],
            fontSize: 10,
            fontStyle: 'bold',
            halign: 'center',
          },
          alternateRowStyles: {
            fillColor: [245, 245, 245],
          },
          margin: { top: 60 },
        });

        // Add footer
        if (exportSettings.includeFooter) {
          const pageCount = doc.internal.getNumberOfPages();
          for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(128, 128, 128);
            doc.text(
              `Page ${i} of ${pageCount}`,
              doc.internal.pageSize.width / 2,
              doc.internal.pageSize.height - 10,
              { align: 'center' },
            );
          }
        }

        doc.save(`${sanitizedFileName}.pdf`);
        break;
      }

      case 'print': {
        printWindow = window.open('', '_blank');
        const validHeaderImageForPrint = validateImageUrl(headerImage);

        // Sanitize all content before inserting into HTML
        const sanitizedHeaderImage = validHeaderImageForPrint
          ? `<img src="${validHeaderImageForPrint}" alt="Header" style="height: 40px; margin-right: 20px;">`
          : '';

        const sanitizedWatermark = exportSettings.addWatermark
          ? `<div style="
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 100px;
            color: rgba(200,200,200,0.3);
            pointer-events: none;
          ">CONFIDENTIAL</div>`
          : '';

        const sanitizedTableHeaders = selectedColumns
          .map((col) => `<th>${sanitizeHtml(col.replace(/([A-Z])/g, ' $1').trim())}</th>`)
          .join('');

        const sanitizedTableRows = exportData
          .map((row) => {
            const cells = selectedColumns
              .map((col) => `<td>${sanitizeHtml(row[col])}</td>`)
              .join('');
            return `<tr>${cells}</tr>`;
          })
          .join('');

        const sanitizedFooter = exportSettings.includeFooter
          ? `<div class="footer">
            <p>Total Records: ${exportData.length}</p>
            <p>Filtered from: ${filteredData.length} records</p>
            <p>Generated on: ${new Date().toLocaleString()}</p>
          </div>`
          : '';

        printWindow.document.write(`
          <html>
            <head>
              <title>Head Count Summary</title>
              <style>
                @media print {
                  @page { size: ${exportSettings.paperSize || 'a4'} ${
          exportSettings.orientation || 'portrait'
        }; margin: 1cm; }
                }
                body { font-family: Arial, sans-serif; }
                .header { 
                  background-color: #0097A7; 
                  color: white; 
                  padding: 20px;
                  margin-bottom: 20px;
                }
                table { 
                  border-collapse: collapse; 
                  width: 100%;
                  margin-bottom: 20px;
                }
                th, td { 
                  border: 1px solid #ddd; 
                  padding: 12px; 
                  text-align: left; 
                }
                th { 
                  background-color: #f85a3e; 
                  color: white; 
                }
                tr:nth-child(even) { background-color: #f5f5f5; }
                .footer {
                  text-align: center;
                  color: #666;
                  font-size: 12px;
                  margin-top: 20px;
                }
                @media print {
                  .no-print { display: none; }
                }
              </style>
            </head>
            <body>
              <div class="header">
                ${sanitizedHeaderImage}
                <h2 style="margin:0">Head Count Summary</h2>
                <small>Generated on: ${new Date().toLocaleString()}</small>
              </div>
              ${sanitizedWatermark}
              <table>
                <thead>
                  <tr>${sanitizedTableHeaders}</tr>
                </thead>
                <tbody>${sanitizedTableRows}</tbody>
              </table>
              ${sanitizedFooter}
              <button class="no-print" onclick="window.print()" style="
                padding: 10px 20px;
                background-color: #0097A7;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                position: fixed;
                top: 20px;
                right: 20px;
              ">Print</button>
            </body>
          </html>
        `);
        printWindow.document.close();
        break;
      }

      case 'email': {
        if (!emailInput) {
          throw new Error('Please enter an email address');
        }

        if (!validateEmail(emailInput)) {
          throw new Error('Please enter a valid email address');
        }

        // In a real implementation, you would send the data to your backend
        // which would then send the email with proper CSRF protection
        setSnackbar({
          open: true,
          message: `Email would be sent to ${sanitizeHtml(emailInput)} with the selected data`,
          severity: 'info',
        });
        break;
      }
    }

    setSnackbar({
      open: true,
      message: `${type.charAt(0).toUpperCase() + type.slice(1)} export completed successfully`,
      severity: 'success',
    });
  } catch (error) {
    // Generic error message to avoid information disclosure
    const errorMessage =
      error.message.includes('No data') ||
      error.message.includes('No columns') ||
      error.message.includes('email address')
        ? error.message
        : 'Export failed. Please try again.';

    setSnackbar({
      open: true,
      message: errorMessage,
      severity: 'error',
    });
  } finally {
    setLoading(false);
    setDownloadOpen(false);
  }
};
