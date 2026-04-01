import { Paper, Grid, Box, Skeleton } from "@mui/material";
import { useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { ExportToExcel } from "../ExportComponent";

const Checkout = ({ hoursFilteredData, loading }) => {
  const [combinedData, setCombinedData] = useState([]);
  const [allBase, setAllBase] = useState([]);
  const [uniqueRanks, setUniqueRanks] = useState([]);
  const currentDate = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (hoursFilteredData) {
      // Get unique ranks
      const ranks = Array.from(
        new Set(hoursFilteredData.map((item) => item.CrewRank))
      ).sort();
      setUniqueRanks(ranks);
      // Get unique bases
      const bases = Array.from(
        new Set(hoursFilteredData.map((item) => item.CrewBase))
      ).sort();
      setAllBase(bases);
      setCombinedData(hoursFilteredData);
    }
  }, [hoursFilteredData]);

  const fixedColumns = [
    // {
    //   field: "CrewType",
    //   headerName: "Crew Type",
    //   width: 150,
    //   flex: 1,
    //   sortable: false,
    //   headerAlign: "center",
    //   align: "center",
    // },
    {
      field: "CrewRank",
      headerName: "Crew Rank",
      width: 150,
      flex: 1,
      sortable: false,
      align: "center",
    },
  ];
  const baseColumns = allBase.map((base) => ({
    field: base,
    headerName: base,
    width: 80,
    flex: 0.56,
    sortable: false,
  }));
  const grandTotalColumn = {
    field: "GrandTotal",
    headerName: "Overall",
    width: 95,
    flex: 1,
    sortable: false,
  };

  const columns = [...fixedColumns, ...baseColumns, grandTotalColumn];

  // In Checkout.js - Update enhanceRows to exclude zeros in calculations
  const enhanceRows = () => {
    const rows = uniqueRanks.map((rank) => {
      const filteredRows = combinedData.filter((row) => row.CrewRank === rank);
      const validRows = filteredRows.filter((row) => row["Act > 10_Hours"] > 0);

      const updatedRow = {
        CrewRank: rank,
        CrewType: filteredRows[0]?.CrewType || "",
        GrandTotal:
          validRows.length > 0
            ? (
                validRows.reduce((sum, row) => sum + row["Act > 10_Hours"], 0) /
                validRows.length
              ).toFixed(1)
            : "0.0",
      };

      allBase.forEach((base) => {
        const baseData = filteredRows.filter((row) => row.CrewBase === base);
        const validBaseData = baseData.filter(
          (row) => row["Act > 10_Hours"] > 0
        );

        updatedRow[base] =
          validBaseData.length > 0
            ? (
                validBaseData.reduce(
                  (sum, row) => sum + row["Act > 10_Hours"],
                  0
                ) / validBaseData.length
              ).toFixed(1)
            : "0.0";
      });

      return {
        ...updatedRow,
        id: rank,
      };
    });

    // Sort rows by CrewType and CrewRank
    rows.sort((a, b) => {
      if (a.CrewType === "FD" && b.CrewType !== "FD") return -1;
      if (a.CrewType !== "FD" && b.CrewType === "FD") return 1;
      if (a.CrewType === b.CrewType)
        return a.CrewRank.localeCompare(b.CrewRank);
      return a.CrewType.localeCompare(b.CrewType);
    });

    // Calculate grand total excluding zeros
    const allValidData = combinedData.filter(
      (item) => item["Act > 10_Hours"] > 0
    );
    const grandTotalValue =
      allValidData.length > 0
        ? (
            allValidData.reduce(
              (sum, item) => sum + item["Act > 10_Hours"],
              0
            ) / allValidData.length
          ).toFixed(1)
        : "0.0";

    const grandTotalRow = {
      id: "grand-total",
      CrewRank: "Overall",
      CrewStatus: "",
      GrandTotal: grandTotalValue,
    };

    allBase.forEach((base) => {
      const baseValidData = combinedData.filter(
        (item) => item.CrewBase === base && item["Act > 10_Hours"] > 0
      );
      grandTotalRow[base] =
        baseValidData.length > 0
          ? (
              baseValidData.reduce(
                (sum, item) => sum + item["Act > 10_Hours"],
                0
              ) / baseValidData.length
            ).toFixed(1)
          : "0.0";
    });

    return [...rows, grandTotalRow];
  };
  const enhancedRows = enhanceRows();


  //   // Calculate DH average
  //   const dhAverage = combinedData.reduce((sum, item) => sum + (item.DH_Hours || 0), 0) / (combinedData.length || 1);

  //   const defaultOptions = {
  //     chart: {
  //       type: "bar",
  //       height: 400,
  //       toolbar: {
  //         show: false
  //       },
  //       animations: {
  //         enabled: true,
  //         easing: "easeinout",
  //         speed: 800
  //       }
  //     },
  //     plotOptions: {
  //       bar: {
  //         horizontal: false,
  //         columnWidth: "45%",
  //         endingShape: "flat",
  //         borderRadius: 8,
  //         distributed: true
  //       }
  //     },
  //     grid: {
  //       xaxis: {
  //         lines: {
  //           show: true
  //         }
  //       },
  //       yaxis: {
  //         lines: {
  //           show: true
  //         }
  //       }
  //     },
  //     dataLabels: {
  //       enabled: true,
  //       formatter: function (val) {
  //         return val.toFixed(1);
  //       },
  //       style: {
  //         fontSize: "12px",
  //         fontFamily: "Montserrat",
  //         colors: ["#000"]
  //       }
  //     },
  //     stroke: {
  //       show: true,
  //       width: [0, 0, 0],
  //       colors: ["transparent"]
  //     },
  //     xaxis: {
  //       categories: ["Published", "Checkout", "Active"],
  //       labels: {
  //         style: {
  //           fontFamily: "Montserrat",
  //           fontSize: "16px",
  //           fontWeight: "bold"
  //         }
  //       },
  //       axisBorder: {
  //         show: true
  //       },
  //       axisTicks: {
  //         show: true
  //       }
  //     },
  //     yaxis: {
  //       min: 0,
  //       max: 100,
  //       tickAmount: 5,
  //       labels: {
  //         style: {
  //           fontFamily: "Montserrat",
  //           fontSize: "12px"
  //         },
  //         formatter: (value) => value.toFixed(0)
  //       }
  //     },
  //     // colors: ["#2196F3", "#FF4081", "#00E676"],
  //     colors: ["#2E7D32", "#FF9800", "#D32F2F", "#2196F3", "#9C27B0"],
  //     legend: {
  //       show: false
  //     },
  //     annotations: {
  //       yaxis: [
  //         {
  //           y: 85,
  //           strokeDashArray: 5,
  //           borderColor: "#831d1d",
  //           label: {
  //             text: "Active Target = 85",
  //             position: "right",
  //             offsetX: 35,
  //             style: {
  //               fontFamily: "Montserrat",
  //               fontSize: "14px",
  //               background: "#fff",
  //               color: "#831d1d",
  //               padding: {
  //                 left: 5,
  //                 right: 5
  //               }
  //             }
  //           }
  //         },
  //         {
  //           y: 70,
  //           strokeDashArray: 5,
  //           borderColor: "#1d2683",
  //           label: {
  //             text: "Checkout Target = 70",
  //             position: "right",
  //             offsetX: 35,
  //             style: {
  //               fontFamily: "Montserrat",
  //               fontSize: "14px",
  //               background: "#fff",
  //               color: "#1d2683",
  //               padding: {
  //                 left: 5,
  //                 right: 5
  //               }
  //             }
  //           }
  //         },
  //         {
  //           y: dhAverage,
  //           strokeDashArray: 5,
  //           borderColor: "#d100b8",
  //           label: {
  //             text: `DH = ${dhAverage.toFixed(1)}`,
  //             position: "right",
  //             offsetX: 35,
  //             style: {
  //               fontFamily: "Montserrat",
  //               fontSize: "14px",
  //               background: "#fff",
  //               color: "#d100b8",
  //               padding: {
  //                 left: 5,
  //                 right: 5
  //               }
  //             }
  //           }
  //         }
  //       ]
  //     }
  //   };

  //   // Calculate averages for the current month
  //   const averages = {
  //     published:
  //       combinedData.reduce((sum, item) => sum + (item.Pub_Hours || 0), 0) /
  //       (combinedData.length || 1),
  //     checkout:
  //       combinedData.reduce(
  //         (sum, item) => sum + (item["Act > 10_Hours"] || 0),
  //         0
  //       ) / (combinedData.length || 1),
  //     active:
  //       combinedData.reduce((sum, item) => sum + (item.Active_Hours || 0), 0) /
  //       (combinedData.length || 1)
  //   };

  //   const series = [
  //     {
  //       name: 'Hours',
  //       data: [averages.published, averages.checkout, averages.active]
  //     }
  //   ];

  //   return {
  //     series,
  //     options: defaultOptions
  //   };
  // }, [combinedData]);

  // Table Loading Skeleton
  const TableSkeleton = () => (
    <Box sx={{ width: "100%", height: "100%", overflow: "hidden" }}>
      {/* Header Skeleton */}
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

      {/* Table Skeleton */}
      <Box sx={{ height: "calc(100% - 80px)", overflowY: "auto" }}>
        {/* Header Row */}
        <Box sx={{ display: "flex", mb: 1 }}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="rectangular"
              width={`${100 / 6}%`}
              height={52}
              sx={{ mx: 0.5, borderRadius: 1 }}
            />
          ))}
        </Box>

        {/* Data Rows */}
        {Array.from({ length: 8 }).map((_, rowIndex) => (
          <Box key={rowIndex} sx={{ display: "flex", mb: 1 }}>
            {Array.from({ length: 6 }).map((_, colIndex) => (
              <Skeleton
                key={colIndex}
                variant="text"
                width={`${100 / 6}%`}
                height={40}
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
          }}
        >
          {loading ? (
            <TableSkeleton />
          ) : (
            <div style={{ height: "100%", width: "100%" }}>
              <Box flex={1} display="flex" justifyContent="flex-end">
                <ExportToExcel
                  apiData={enhancedRows}
                  columnDefs={columns}
                  fileName={`Act>10_Hours_Report_${currentDate}`}
                />
              </Box>
              <Box sx={{ boxShadow: 8, height: "calc(100% - 50px)" }}>
                <DataGrid
                  rows={enhancedRows}
                  columns={columns}
                  // slots={{
                  //   toolbar: GridToolbar,
                  // }}
                  hideFooter
                  density="comfortable"
                  disableRowSelectionOnClick
                  componentsProps={{
                    header: {
                      sx: {
                        fontWeight: "bold",
                        fontFamily: "Montserrat",
                      },
                    },
                  }}
                  sx={{
                    "& .MuiDataGrid-row": {
                      "&:nth-of-type(odd)": {
                        backgroundColor: "rgba(255, 224, 224, 0.8)",
                        fontFamily: "Montserrat",
                        fontWeight: "medium",
                      },
                      "&:nth-of-type(even)": {
                        backgroundColor: "rgba(224, 255, 255, 0.8)",
                        fontFamily: "Montserrat",
                        fontWeight: "medium",
                      },
                    },
                    "& .MuiDataGrid-row:last-child .MuiDataGrid-cell": {
                      fontWeight: "bold",
                      fontFamily: "Montserrat",
                    },
                    "& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader:last-child":
                      {
                        fontWeight: "bold",
                        fontFamily: "Montserrat",
                        backgroundColor: "rgba(200, 200, 200, 0.5)",
                      },
                    "& .MuiDataGrid-columnHeader": {
                      fontWeight: "bold",
                      fontFamily: "Montserrat",
                      backgroundColor: "#FF6322",
                      color: "white",
                      fontSize: "1em",
                    },
                    "& .MuiDataGrid-columnHeaderTitle": {
                      fontWeight: "bold",
                      fontFamily: "Montserrat",
                      backgroundColor: "#FF6322",
                    },
                  }}
                />
              </Box>
            </div>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
};
export default Checkout;
