import { useState, useEffect } from "react";
import { Box, Table, TableBody, TableCell, TableHead, TableRow, Typography, TableSortLabel } from "@mui/material";
import { ExportToExcel } from "../ExportComponent";
import AirplaneLoader from "../Loader/AirplaneLoader";

const CCCrewTable = ({ data, status }) => {
  const [combinedData, setCombinedData] = useState([]);
  const [allBase, setAllBase] = useState([]);
  const [uniqueCrewStatuses, setUniqueCrewStatuses] = useState([]);
  const [sortConfig, setSortConfig] = useState({ column: null, direction: 'asc' });
  const currentDate = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (data) {
      const filteredData = data.filter(
        (item) =>
          item.RankCode === "CC" ||
          item.RankCode === "GI" ||
          item.RankCode === "SCC" ||
          item.RankCode === "TRCC"
      );
      setCombinedData(filteredData);

      const bases = Array.from(
        new Set(filteredData.map((item) => item.Base).filter((base) => base))
      ).sort();
      setAllBase(bases);

      const statuses = Array.from(
        new Set(
          filteredData.map((item) => `${item.CrewStatus}-${item.RankCode}`)
        )
      )
        .map((combinedKey) => {
          const [CrewStatus, RankCode] = combinedKey.split("-");
          return { CrewStatus, RankCode };
        })
        .sort((a, b) => a.CrewStatus.localeCompare(b.CrewStatus));
      setUniqueCrewStatuses(statuses);
    }
  }, [data]);

  const handleSort = (field) => {
    let direction = 'asc';
    if (sortConfig.column === field && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ column: field, direction });
  };

  const fixedColumns = [
    {
      field: "RankCode",
      headerName: "Crew Rank",
      width: 150,
      align: "center",
    },
    {
      field: "CrewStatus",
      headerName: "Crew Status",
      width: 150,
      align: "left",
    },
  ];

  const baseColumns = allBase.map((base) => ({
    field: base,
    headerName: base,
    width: 90,
    align: "center",
  }));

  const grandTotalColumn = {
    field: "GrandTotal",
    headerName: "Grand Total",
    width: 95,
    align: "center",
  };

  const columns = [...fixedColumns, ...baseColumns, grandTotalColumn];

  const enhanceRows = () => {
    const rows = uniqueCrewStatuses.map(({ CrewStatus, RankCode }) => {
      const filteredRows = combinedData.filter(
        (row) => row.CrewStatus === CrewStatus && row.RankCode === RankCode
      );
      const updatedRow = {
        CrewStatus,
        RankCode,
        GrandTotal: filteredRows.length,
      };

      allBase.forEach((base) => {
        const count = filteredRows.filter((row) => row.Base === base).length;
        updatedRow[base] = count.toString();
      });

      return {
        ...updatedRow,
        id: `${CrewStatus}-${RankCode}`,
      };
    });

    let sortedRows = [...rows];
    if (sortConfig.column) {
      const directionMultiplier = sortConfig.direction === 'asc' ? 1 : -1;
      sortedRows.sort((a, b) => {
        let aVal = a[sortConfig.column];
        let bVal = b[sortConfig.column];
        let comparison = 0;
        if (sortConfig.column === 'CrewStatus' || sortConfig.column === 'RankCode') {
          aVal = aVal.toString();
          bVal = bVal.toString();
          comparison = aVal.localeCompare(bVal);
        } else {
          const aNum = parseInt(aVal, 10) || 0;
          const bNum = parseInt(bVal, 10) || 0;
          comparison = aNum - bNum;
        }
        return comparison * directionMultiplier;
      });
    }

    const grandTotalRow = {
      id: "grand-total",
      CrewStatus: "Grand Total",
      RankCode: "",
      GrandTotal: sortedRows.reduce((sum, row) => sum + row.GrandTotal, 0),
    };

    allBase.forEach((base) => {
      grandTotalRow[base] = sortedRows
        .reduce((sum, row) => sum + parseInt(row[base] || 0, 10), 0)
        .toString();
    });

    return [...sortedRows, grandTotalRow];
  };

  const enhancedRows = enhanceRows();

  if (status === "loading") {
    return <AirplaneLoader message="Loading Cabin Crew Data..." />;
  }

  return (
    <Box sx={{ height: "auto", width: "100%" }}>
      <Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center", mb: 2 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: "bold",
            color: "#c71b27ff",
            marginRight: 2,
            fontFamily: "Montserrat",
          }}
        >
          Crew Count
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
            height: 3,
            background: "linear-gradient(to right, #c71b27ff, transparent)",
            alignSelf: "center",
            marginX: 2,
          }}
        />
        <ExportToExcel
          apiData={enhancedRows}
          columnDefs={columns}
          fileName={`StatMach_CC Headcount Report_${currentDate}`}
        />
      </Box>
      <Box sx={{ boxShadow: 8, maxHeight: 400, overflow: "auto", border: "1px solid rgba(0, 0, 0, 0.12)" }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.field}
                  sx={{
                    width: column.width,
                    textAlign: column.align || "left",
                    fontWeight: "bold",
                    fontFamily: "Montserrat",
                    backgroundColor:
                      column.field === "GrandTotal"
                        ? "#c71b27ff"
                        : "#c71b27ff",
                    color: column.field === "GrandTotal" ? "white" : "white",
                    fontSize: "0.9rem",
                    padding: "1.2px",
                    border: "1px solid rgba(0, 0, 0, 0.12)",
                  }}
                >
                  <TableSortLabel
                    active={sortConfig.column === column.field}
                    direction={sortConfig.column === column.field ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort(column.field)}
                    sx={{
                      color: 'inherit',
                      '& .MuiTableSortLabel-icon': {
                        color: 'inherit !important',
                      },
                    }}
                  >
                    {column.headerName}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {enhancedRows.map((row, rowIndex) => (
              <TableRow
                key={row.id}
                sx={{
                  backgroundColor:
                    row.id !== "grand-total"
                      ? (rowIndex % 2 === 0 ? "rgba(255, 224, 224, 0.8)" : "rgba(224, 255, 255, 0.8)")
                      : "inherit",
                }}
              >
                {columns.map((column) => (
                  <TableCell
                    key={`${row.id}-${column.field}`}
                    sx={{
                      textAlign: column.align || "left",
                      fontFamily: "Montserrat",
                      fontWeight: row.id === "grand-total" ? "bold" : "medium",
                      fontSize: "0.85rem",
                      padding: "4px 8px",
                      border: "1px solid rgba(0, 0, 0, 0.12)",
                    }}
                  >
                    {row[column.field] || ""}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
};

export default CCCrewTable;