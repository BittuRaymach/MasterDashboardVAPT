import { useEffect, useState } from "react";
import {
  Container,
  Grid,
  Paper,
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
} from "@mui/material";
import {
  ErrorOutline,
  Event,
  NotificationImportant,
  Schedule,
  DateRange,
} from "@mui/icons-material";
import { parse } from "date-fns";
import { ExportToExcel } from "../../ExportComponent";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";

const AepExpirySummaryCard = ({ filteredData }) => {
  // Function to get current and upcoming three months
  const getMonthNames = () => {
    const today = new Date();
    const months = [];
    for (let i = 0; i < 4; i++) {
      const date = new Date(today.getFullYear(), today.getMonth() + i);
      months.push(date.toLocaleString("en-US", { month: "long" }));
    }
    return months;
  };

  const [currentMonth, nextMonth1, nextMonth2, nextMonth3] = getMonthNames();

  const parseDate = (dateString) => {
    try {
      if (!dateString) return null;
      if (dateString.includes("-")) {
        return parse(dateString, "dd-MM-yyyy", new Date());
      }
      return new Date(dateString);
    } catch {
      console.warn(`Invalid date format: ${dateString}`);
      return null;
    }
  };

  const formatDisplayDate = (dateString) => {
    try {
      if (!dateString) return "N/A";
      if (dateString.match(/^\d{2}-\d{2}-\d{4}$/)) {
        return dateString;
      }
      const date = parseDate(dateString);
      if (!date) return "Invalid Date";
      return date
        .toLocaleString("en-US", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
        .replace(/\//g, "-");
    } catch {
      return dateString;
    }
  };

  const filterDataByCategory = (data, category) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const nextMonthStart = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      1
    );
    const twoMonthsStart = new Date(
      today.getFullYear(),
      today.getMonth() + 2,
      1
    );
    const threeMonthsStart = new Date(
      today.getFullYear(),
      today.getMonth() + 3,
      1
    );
    const fourMonthsStart = new Date(
      today.getFullYear(),
      today.getMonth() + 4,
      1
    );

    return data.filter((item) => {
      const expiryDate = parseDate(item.ExpiryDate);
      if (!expiryDate) return false;

      switch (category) {
        case "Expired As of Today":
          return expiryDate <= today;
        case `Expiring in ${currentMonth}`:
          return expiryDate > today && expiryDate < nextMonthStart;
        case `Expiring in ${nextMonth1}`:
          return expiryDate >= nextMonthStart && expiryDate < twoMonthsStart;
        case `Expiring in ${nextMonth2}`:
          return expiryDate >= twoMonthsStart && expiryDate < threeMonthsStart;
        case `Expiring in ${nextMonth3}`:
          return expiryDate >= threeMonthsStart && expiryDate < fourMonthsStart;
        default:
          return false;
      }
    });
  };

  const [counts, setCounts] = useState({
    asOnToday: 0,
    currentMonth: 0,
    currentMonthPlusOne: 0,
    currentMonthPlusTwo: 0,
    currentMonthPlusThree: 0,
  });
  const [open, setOpen] = useState(false);
  const [selectedData, setSelectedData] = useState([]);
  const [dialogTitle, setDialogTitle] = useState("");
  const currentDate = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const categorizeData = (data) => {
      const initialCategoryState = {
        asOnToday: 0,
        currentMonth: 0,
        currentMonthPlusOne: 0,
        currentMonthPlusTwo: 0,
        currentMonthPlusThree: 0,
      };

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      data.forEach((item) => {
        const expiryDate = parseDate(item.ExpiryDate);
        if (!expiryDate) return;

        const nextMonthStart = new Date(
          today.getFullYear(),
          today.getMonth() + 1,
          1
        );
        const twoMonthsStart = new Date(
          today.getFullYear(),
          today.getMonth() + 2,
          1
        );
        const threeMonthsStart = new Date(
          today.getFullYear(),
          today.getMonth() + 3,
          1
        );
        const fourMonthsStart = new Date(
          today.getFullYear(),
          today.getMonth() + 4,
          1
        );

        if (expiryDate <= today) {
          initialCategoryState.asOnToday++;
        } else if (expiryDate < nextMonthStart) {
          initialCategoryState.currentMonth++;
        } else if (expiryDate < twoMonthsStart) {
          initialCategoryState.currentMonthPlusOne++;
        } else if (expiryDate < threeMonthsStart) {
          initialCategoryState.currentMonthPlusTwo++;
        } else if (expiryDate < fourMonthsStart) {
          initialCategoryState.currentMonthPlusThree++;
        }
      });

      return initialCategoryState;
    };

    const categorizedCounts = categorizeData(filteredData);
    setCounts(categorizedCounts);
  }, [filteredData]);

  const handleCardClick = (category) => {
    const filtered = filterDataByCategory(filteredData, category);
    setSelectedData(filtered);
    setDialogTitle(category);
    setOpen(true);
  };

  const rows = selectedData.map((row, index) => ({
    id: index,
    ID: row.ID,
    Name: row.Name,
    Base: row.Base,
    RankCode: row.RankCode,
    DOJ: formatDisplayDate(row.DOJ),
    CrewStatus: row.CrewStatus,
    CrewType: row.CrewType,
    DocStatus: row.DocStatus,
    FleetType: row.FleetType,
    DocType: row.DocType,
    DocNo: row.DocNo,
    IssueDate: formatDisplayDate(row.IssueDate),
    ExpiryDate: formatDisplayDate(row.ExpiryDate),
    employmentEndDate: formatDisplayDate(row.EmploymentEnd),
    Delta: row.Delta,
    CurrentRosterCode: row.CurrentRosterCode,
  }));

  const columns = [
    { field: "ID", headerName: "ID", flex: 1 },
    { field: "Name", headerName: "Name", flex: 1.5 },
    { field: "DocType", headerName: "Doc Type", flex: 1 },
    { field: "CrewType", headerName: "Crew Type", flex: 1 },
    { field: "CrewStatus", headerName: "Crew Status", flex: 1 },
    { field: "Base", headerName: "Base", flex: 1 },
    { field: "FleetType", headerName: "FleetType", flex: 1 },
    { field: "RankCode", headerName: "Rank", flex: 1 },
    { field: "DOJ", headerName: "DOJ", flex: 1 },
    { field: "DocStatus", headerName: "Doc Status", flex: 1 },
    { field: "DocNo", headerName: "Doc No.", flex: 1 },
    { field: "IssueDate", headerName: "Issue Date", flex: 1 },
    { field: "ExpiryDate", headerName: "Expiry Date", flex: 1 },
    {
      field: "employmentEndDate",
      headerName: "Employment End Date",
      flex: 1,
    },
    { field: "Delta", headerName: "Delta", flex: 1 },
    { field: "CurrentRosterCode", headerName: "Roster Code", flex: 1 },
  ];

  return (
    <>
      <Container
        maxWidth={false}
        sx={{
          px: { xs: 1, md: 2 },
          height: "100%",
          maxWidth: "2000px",
          margin: "0 auto",
        }}
      >
        {/* Statistics Cards */}
        <Grid container spacing={2} sx={{ mt: "0px", mb: 2 }}>
          {/* Expired As of Today */}
          <Grid size={{ xs: 12, md: 2.4 }}>
            <Box
              sx={{ cursor: "pointer" }}
              onClick={() => handleCardClick("Expired As of Today")}
            >
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(255, 235, 238, 0.8)", // Light red
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat",
                      fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                      color: "#B71C1C", // Dark red
                    }}
                  >
                    Expired As of Today
                  </Typography>
                  <ErrorOutline
                    sx={{ color: "#B71C1C", marginRight: 1, fontSize: "40px" }}
                  />
                </Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                    color: "#B71C1C",
                  }}
                >
                  {counts.asOnToday}
                </Typography>
              </Paper>
            </Box>
          </Grid>
          {/* Expiring in Current Month */}
          <Grid size={{ xs: 12, md: 2.4 }}>
            <Box
              sx={{ cursor: "pointer" }}
              onClick={() => handleCardClick(`Expiring in ${currentMonth}`)}
            >
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(204, 255, 204, 0.8)", // Light green
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat",
                      fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                      color: "#006400", // Dark green
                    }}
                  >
                    Expiring in {currentMonth}
                  </Typography>
                  <Event
                    sx={{ color: "#006400", marginRight: 1, fontSize: "40px" }}
                  />
                </Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                    color: "#006400",
                  }}
                >
                  {counts.currentMonth}
                </Typography>
              </Paper>
            </Box>
          </Grid>
          {/* Expiring in Current Month + 1 */}
          <Grid size={{ xs: 12, md: 2.4 }}>
            <Box
              sx={{ cursor: "pointer" }}
              onClick={() => handleCardClick(`Expiring in ${nextMonth1}`)}
            >
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(153, 255, 153, 0.8)", // Slightly darker light green
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat",
                      fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                      color: "#006400",
                    }}
                  >
                    Expiring in {nextMonth1}
                  </Typography>
                  <NotificationImportant
                    sx={{ color: "#006400", marginRight: 1, fontSize: "40px" }}
                  />
                </Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                    color: "#006400",
                  }}
                >
                  {counts.currentMonthPlusOne}
                </Typography>
              </Paper>
            </Box>
          </Grid>
          {/* Expiring in Current Month + 2 */}
          <Grid size={{ xs: 12, md: 2.4 }}>
            <Box
              sx={{ cursor: "pointer" }}
              onClick={() => handleCardClick(`Expiring in ${nextMonth2}`)}
            >
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(102, 204, 102, 0.8)", // Medium green
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat",
                      fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                      color: "#006400",
                    }}
                  >
                    Expiring in {nextMonth2}
                  </Typography>
                  <Schedule
                    sx={{ color: "#006400", marginRight: 1, fontSize: "40px" }}
                  />
                </Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                    color: "#006400",
                  }}
                >
                  {counts.currentMonthPlusTwo}
                </Typography>
              </Paper>
            </Box>
          </Grid>
          {/* Expiring in Current Month + 3 */}
          <Grid size={{ xs: 12, md: 2.4 }}>
            <Box
              sx={{ cursor: "pointer" }}
              onClick={() => handleCardClick(`Expiring in ${nextMonth3}`)}
            >
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(0, 100, 0, 0.8)", // Dark green
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat",
                      fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                      color: "#FFFFFF", // White for contrast on dark green
                    }}
                  >
                    Expiring in {nextMonth3}
                  </Typography>
                  <DateRange
                    sx={{ color: "#FFFFFF", marginRight: 1, fontSize: "40px" }}
                  />
                </Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                    color: "#FFFFFF",
                  }}
                >
                  {counts.currentMonthPlusThree}
                </Typography>
              </Paper>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Dialog with Table */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="xxl"
        fullWidth
      >
        <DialogTitle
          textAlign="center"
          fontFamily="Montserrat"
          fontWeight="bold"
          fontSize={20}
        >
          AEP Details - {dialogTitle}
          <Box flex={1} display="flex" justifyContent="flex-end">
            <ExportToExcel
              apiData={rows}
              columnDefs={columns}
              fileName={`StatMach_AEP - Expired ${dialogTitle} ${currentDate}`}
            />
          </Box>
        </DialogTitle>
        <DialogContent>
          <div style={{ height: 600, width: "100%" }}>
            <DataGrid
              rows={rows}
              columns={columns}
              disableRowSelectionOnClick
              slots={{
                toolbar: GridToolbar,
              }}
              sx={{
                "& .MuiDataGrid-row:nth-of-type(odd)": {
                  backgroundColor: "rgba(255, 224, 224, 0.8)",
                  fontFamily: "Montserrat",
                  fontWeight: "medium",
                },
                "& .MuiDataGrid-row:nth-of-type(even)": {
                  backgroundColor: "rgba(224, 255, 255, 0.8)",
                  fontFamily: "Montserrat",
                  fontWeight: "medium",
                },
                "& .MuiDataGrid-columnHeader": {
                  fontWeight: "bold",
                  fontFamily: "Montserrat",
                  backgroundColor: "#ff6322",
                  color: "white",
                },
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AepExpirySummaryCard;
