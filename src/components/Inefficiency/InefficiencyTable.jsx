import {
  Paper,
  Grid,
  Box,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { ExportToExcel } from "../ExportComponent";
import CountUp from "react-countup";

const InefficiencyTable = ({ headcountData, loading }) => {
  const [combinedData, setCombinedData] = useState([]);
  const [allBase, setAllBase] = useState([]);
  const [uniqueRanks, setUniqueRanks] = useState([]);
  const [sortConfig, setSortConfig] = useState({
    column: null,
    direction: "asc",
  });
  const currentDate = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (headcountData && headcountData.length > 0) {
      const ranks = Array.from(
        new Set(headcountData.map((item) => item.CrewRank))
      ).sort();
      setUniqueRanks(ranks);

      const bases = Array.from(
        new Set(headcountData.map((item) => item.CrewBase))
      ).sort();
      setAllBase(bases);

      setCombinedData(headcountData);
    }
  }, [headcountData]);

  const handleSort = (field) => {
    let direction = "asc";
    if (sortConfig.column === field && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ column: field, direction });
  };

  const fixedColumns = [
    {
      field: "CrewRank",
      headerName: "Crew Rank",
      width: 150,
      flex: 1,
      sortable: false,
      align: "center",
      headerAlign: "center",
    },
  ];

  const baseColumns = allBase.map((base, index) => ({
    field: base,
    headerName: base,
    width: 80,
    flex: 0.56,
    sortable: true,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => {
      const value = params.value ?? 0;
      return (
        <CountUp
          end={value}
          duration={1}
          delay={index * 0.1}
          formattingFn={(v) => (v === 0 ? "0" : v.toLocaleString("en-IN"))}
          preserveValue={true}
        />
      );
    },
  }));

  const grandTotalColumn = {
    field: "GrandTotal",
    headerName: "Overall",
    width: 95,
    flex: 1,
    sortable: true,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => {
      const value = params.value ?? 0;
      return (
        <CountUp
          end={value}
          duration={1}
          delay={allBase.length * 0.1}
          formattingFn={(v) => v.toLocaleString("en-IN")}
          preserveValue={true}
        />
      );
    },
  };

  const columns = [...fixedColumns, ...baseColumns, grandTotalColumn];

  const enhanceRows = () => {
    const rows = uniqueRanks.map((rank) => {
      const filteredRows = combinedData.filter((row) => row.CrewRank === rank);
      const validRows = filteredRows.filter((row) => row["TotalHeadcount"] > 0);

      const updatedRow = {
        CrewRank: rank,
        CrewType: filteredRows[0]?.CrewType || "",
        GrandTotal: validRows.reduce(
          (sum, row) => sum + (Number(row["TotalHeadcount"]) || 0),
          0
        ),
      };

      // CRITICAL: Always set every base column, even if no data
      allBase.forEach((base) => {
        const baseData = filteredRows.filter((row) => row.CrewBase === base);
        const validBaseData = baseData.filter(
          (row) => row["TotalHeadcount"] > 0
        );

        const count = validBaseData.length
          ? validBaseData.reduce(
              (sum, row) => sum + (Number(row["TotalHeadcount"]) || 0),
              0
            )
          : 0;

        updatedRow[base] = count; // Always assign
      });

      return { ...updatedRow, id: rank };
    });

    // Sorting
    let sortedRows = [...rows];
    if (sortConfig.column) {
      const directionMultiplier = sortConfig.direction === "asc" ? 1 : -1;
      sortedRows.sort((a, b) => {
        const aVal = a[sortConfig.column];
        const bVal = b[sortConfig.column];

        if (sortConfig.column === "CrewRank") {
          return aVal.localeCompare(bVal) * directionMultiplier;
        } else {
          const aNum = parseInt(aVal, 10) || 0;
          const bNum = parseInt(bVal, 10) || 0;
          return (aNum - bNum) * directionMultiplier;
        }
      });
    } else {
      // Default: FD first, then by rank
      sortedRows.sort((a, b) => {
        if (a.CrewType === "FD" && b.CrewType !== "FD") return -1;
        if (a.CrewType !== "FD" && b.CrewType === "FD") return 1;
        return a.CrewRank.localeCompare(b.CrewRank);
      });
    }

    // Grand Total Row
    const grandTotalRow = {
      id: "grand-total",
      CrewRank: "Overall",
      GrandTotal: sortedRows.reduce(
        (sum, row) => sum + (row.GrandTotal || 0),
        0
      ),
    };

    allBase.forEach((base) => {
      grandTotalRow[base] = sortedRows.reduce(
        (sum, row) => sum + (Number(row[base]) || 0),
        0
      );
    });

    return [...sortedRows, grandTotalRow];
  };

  const enhancedRows = enhanceRows();

  const TableSkeleton = () => (
    <Box sx={{ width: "100%", height: "100%", overflow: "hidden" }}>
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        width="100%"
        mb={3}
      >
        <Skeleton variant="text" width={250} height={45} />
        <Box sx={{ flexGrow: 1, mx: 2 }}>
          <Skeleton variant="text" height={30} />
        </Box>
        <Skeleton
          variant="rectangular"
          width={120}
          height={35}
          sx={{ borderRadius: 1 }}
        />
      </Box>
      <Box sx={{ height: "calc(100% - 80px)", overflowY: "auto" }}>
        <Box sx={{ display: "flex", mb: 1 }}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="rectangular"
              width={`${100 / 6}%`}
              height={40}
              sx={{ mx: 0.5, borderRadius: 1 }}
            />
          ))}
        </Box>
        {Array.from({ length: 8 }).map((_, rowIndex) => (
          <Box key={rowIndex} sx={{ display: "flex", mb: 1 }}>
            {Array.from({ length: 6 }).map((_, colIndex) => (
              <Skeleton
                key={colIndex}
                variant="text"
                width={`${100 / 6}%`}
                height={32}
                sx={{ mx: 0.5 }}
              />
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );

  return (
    <Grid container spacing={2} sx={{ height: "100%" }}>
      <Grid size={{ xs: 12 }} sx={{ height: "100%" }}>
        <Paper
          sx={{
            p: 2,
            display: "flex",
            flexDirection: "column",
            height: "100%",
            background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            borderRadius: "8px",
            boxShadow: 3,
          }}
        >
          {loading ? (
            <TableSkeleton />
          ) : (
            <div style={{ height: "100%", width: "100%" }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography
                  variant="h5"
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
                    background:
                      "linear-gradient(to right, #c71b27ff, transparent)",
                    alignSelf: "center",
                    marginX: 2,
                  }}
                />
                <ExportToExcel
                  apiData={enhancedRows}
                  columnDefs={columns}
                  fileName={`Headcount_Report_${currentDate}`}
                />
              </Box>

              <Box
                sx={{
                  boxShadow: 8,
                  maxHeight: 400,
                  overflow: "auto",
                  border: "1px solid rgba(0, 0, 0, 0.12)",
                }}
              >
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      {columns.map((column) => (
                        <TableCell
                          key={column.field}
                          sx={{
                            width: column.width,
                            textAlign: column.headerAlign || "left",
                            fontWeight: "bold",
                            fontFamily: "Montserrat",
                            backgroundColor: "#c71b27ff",
                            color: "#e0e0e0",
                            fontSize: "0.75rem",
                            padding: "4px",
                            border: "1px solid rgba(0, 0, 0, 0.12)",
                          }}
                        >
                          {column.sortable !== false ? (
                            <TableSortLabel
                              active={sortConfig.column === column.field}
                              direction={
                                sortConfig.column === column.field
                                  ? sortConfig.direction
                                  : "asc"
                              }
                              onClick={() => handleSort(column.field)}
                              sx={{
                                fontSize: "0.75rem",
                                color: "#e0e0e0",
                                "&.Mui-active": { color: "white" },
                                "&:hover": { color: "white" },
                                "& .MuiTableSortLabel-icon": {
                                  color: "white !important",
                                  opacity: 1,
                                },
                              }}
                            >
                              {column.headerName}
                            </TableSortLabel>
                          ) : (
                            column.headerName
                          )}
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
                              ? rowIndex % 2 === 0
                                ? "rgba(255, 224, 224, 0.8)"
                                : "rgba(224, 255, 255, 0.8)"
                              : "rgba(200, 200, 200, 0.3)",
                        }}
                      >
                        {columns.map((column) => {
                          const value = row[column.field];
                          const displayValue =
                            value === 0 || value === undefined
                              ? "0"
                              : column.field === "CrewRank"
                              ? value
                              : value;

                          return (
                            <TableCell
                              key={`${row.id}-${column.field}`}
                              sx={{
                                textAlign: column.align || "left",
                                fontFamily: "Montserrat",
                                fontWeight:
                                  row.id === "grand-total" ? "bold" : "medium",
                                fontSize: "0.75rem",
                                padding: "2px 8px",
                                border: "1px solid rgba(0, 0, 0, 0.12)",
                              }}
                            >
                              {column.renderCell
                                ? column.renderCell({ value })
                                : displayValue}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </div>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
};

export default InefficiencyTable;
