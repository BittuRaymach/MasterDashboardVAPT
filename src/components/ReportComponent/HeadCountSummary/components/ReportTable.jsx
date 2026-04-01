import { Box, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import DownloadPopup from "../../DownloadPopup";
import TableSkeleton from "../../TableSkeleton";

const ReportTable = ({ data, loading, downloadOpen, onCloseDownload }) => {
  console.log("ReportTable data:", data);

  // Constants for styles
  const tableHeaderStyle = {
    backgroundColor: "#0097A7",
    padding: "8px",
    textAlign: "center",
    border: "1px solid #B7B7B7",
    fontFamily: "Montserrat",
  };

  const cellStyle = {
    padding: "8px",
    textAlign: "center",
    border: "1px solid #B7B7B7",
    fontFamily: "Montserrat",
  };

  const noDataStyle = {
    fontFamily: "Montserrat",
    color: "#666",
    textAlign: "center",
  };

  // Loading state
  if (loading) {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          backgroundColor: "#fff",
          borderRadius: 2,
          overflow: "hidden",
          boxShadow: 1,
          p: 2,
        }}
      >
        <TableSkeleton />
      </Box>
    );
  }

  // No data available
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        p={3}
        height="100%"
        sx={{
          backgroundColor: "#fff",
          borderRadius: 2,
          boxShadow: 1,
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize: 48, color: "#f85a3e", mb: 2 }} />
        <Typography variant="h6" sx={noDataStyle} fontFamily="Montserrat">
          No data available for this report
        </Typography>
      </Box>
    );
  }

  // Process data for display
  const processData = (data) => {
    return data.reduce((acc, item) => {
      const base = item.Base || "Gross Head Count";
      if (!acc[base]) {
        acc[base] = [];
      }
      acc[base].push(item);
      return acc;
    }, {});
  };

  // Get unique fleets, ranks, and crew types
  const getUniqueValues = (data, key) => {
    return [...new Set(data.map((item) => item[key]).filter(Boolean))].sort();
  };

  const allFleets = getUniqueValues(data, "FleetType");
  const allRanks = getUniqueValues(data, "Rank");

  // Separate fleets for Flight Deck (exclude "Cross") and Cabin Crew (include "Cross")
  const flightDeckFleets = allFleets.filter((fleet) => fleet !== "Cross");
  const cabinCrewFleets = allFleets; // Cabin Crew includes all fleets, including "Cross"

  // Determine crew types (Flight Deck: CP, FO; Cabin Crew: CC, SCC, TRCC, Cross)
  const crewTypes = {
    FlightDeck: allRanks.filter((rank) => ["CP", "FO"].includes(rank)),
    CabinCrew: allRanks.filter((rank) => ["CC", "SCC", "TRCC", "Cross"].includes(rank)),
  };

  // Calculate head count
  const calculateHeadCount = (rank, fleetCode, base = "Gross Head Count") => {
    const filteredData = data.filter((item) => {
      const matchesRankAndFleet = item.Rank === rank && item["FleetType"] === fleetCode;
      const matchesBase = base === "Gross Head Count" || item.Base === base;
      return matchesRankAndFleet && matchesBase;
    });

    return filteredData.reduce(
      (total, item) => total + (parseInt(item["HeadCount"], 10) || 0),
      0
    );
  };

  // Calculate column totals
  const calculateColumnTotals = (ranks, fleetCodes, base) => {
    return fleetCodes.reduce((totals, fleet) => {
      totals[fleet] = ranks.reduce(
        (sum, rank) => sum + calculateHeadCount(rank, fleet, base),
        0
      );
      return totals;
    }, {});
  };

  // Render table
  const renderTable = (items, base) => {
    const renderRow = (rank, fleetCodes) => {
      const rowCounts = fleetCodes.map((fleet) =>
        calculateHeadCount(rank, fleet, base)
      );
      const rowTotal = rowCounts.reduce((sum, count) => sum + count, 0);

      return (
        <tr key={rank}>
          <td style={cellStyle}>
            {rank === "CP"
              ? "Captain CP"
              : rank === "FO"
              ? "First Officer FO"
              : rank}
          </td>
          {rowCounts.map((count, i) => (
            <td key={i} style={cellStyle}>
              {count}
            </td>
          ))}
          <td style={cellStyle}>{rowTotal}</td>
        </tr>
      );
    };

    return (
      <Box key={base} sx={{ mb: 5 }}>
        {base !== "Gross Head Count" && (
          <Typography
            sx={{
              bgcolor: "#f85a3e",
              p: 1,
              fontWeight: "bold",
              borderBottom: "1px solid #B7B7B7",
              fontFamily: "Montserrat",
              color: "#fff",
            }}
          >
            Base: {base}
          </Typography>
        )}

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginBottom: "20px",
          }}
        >
          {/* Flight Deck Section */}
          {crewTypes.FlightDeck.length > 0 && (
            <>
              <thead>
                <tr>
                  <th style={tableHeaderStyle}>Flight Deck</th>
                  {[...flightDeckFleets, "Total"].map((header) => (
                    <th key={header} style={tableHeaderStyle}>
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {crewTypes.FlightDeck.map((rank) => renderRow(rank, flightDeckFleets))}
                <tr>
                  <td
                    style={{
                      ...cellStyle,
                      fontWeight: "bold",
                      fontFamily: "Montserrat",
                    }}
                  >
                    Total
                  </td>
                  {flightDeckFleets.map((fleet, i) => {
                    const columnTotals = calculateColumnTotals(crewTypes.FlightDeck, flightDeckFleets, base);
                    return (
                      <td
                        key={i}
                        style={{
                          ...cellStyle,
                          fontWeight: "bold",
                          fontFamily: "Montserrat",
                        }}
                      >
                        {columnTotals[fleet]}
                      </td>
                    );
                  })}
                  <td
                    style={{
                      ...cellStyle,
                      fontWeight: "bold",
                      fontFamily: "Montserrat",
                    }}
                  >
                    {Object.values(calculateColumnTotals(crewTypes.FlightDeck, flightDeckFleets, base)).reduce(
                      (sum, val) => sum + val,
                      0
                    )}
                  </td>
                </tr>
              </tbody>
            </>
          )}

          {/* Cabin Crew Section */}
          {crewTypes.CabinCrew.length > 0 && (
            <>
              <thead>
                <tr>
                  <th style={tableHeaderStyle}>Cabin Crew</th>
                  {[...cabinCrewFleets, "Total"].map((header) => (
                    <th key={header} style={tableHeaderStyle}>
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {crewTypes.CabinCrew.map((rank) => renderRow(rank, cabinCrewFleets))}
                <tr>
                  <td
                    style={{
                      ...cellStyle,
                      fontWeight: "bold",
                      fontFamily: "Montserrat",
                    }}
                  >
                    Total
                  </td>
                  {cabinCrewFleets.map((fleet, i) => {
                    const columnTotals = calculateColumnTotals(crewTypes.CabinCrew, cabinCrewFleets, base);
                    return (
                      <td
                        key={i}
                        style={{
                          ...cellStyle,
                          fontWeight: "bold",
                          fontFamily: "Montserrat",
                        }}
                      >
                        {columnTotals[fleet]}
                      </td>
                    );
                  })}
                  <td
                    style={{
                      ...cellStyle,
                      fontWeight: "bold",
                    }}
                  >
                    {Object.values(calculateColumnTotals(crewTypes.CabinCrew, cabinCrewFleets, base)).reduce(
                      (sum, val) => sum + val,
                      0
                    )}
                  </td>
                </tr>
              </tbody>
            </>
          )}
        </table>
      </Box>
    );
  };

  const groupedData = processData(data);

  return (
    <Box
      sx={{
        width: "100%",
        backgroundColor: "#fff",
        borderRadius: 2,
        overflow: "hidden",
        boxShadow: 1,
        p: 2,
      }}
    >
      <Typography
        variant="h6"
        sx={{
          mb: 2,
          fontFamily: "Montserrat",
          color: "#333",
          textAlign: "center",
          fontWeight: "bold",
        }}
      >
        Head Count Summary Report
      </Typography>

      {/* Gross Head Count Section */}
      <Box sx={{ mb: 4 }}>
        <Typography
          sx={{
            bgcolor: "#f85a3e",
            p: 1,
            fontWeight: "bold",
            borderBottom: "1px solid #B7B7B7",
            fontFamily: "Montserrat",
            color: "#fff",
          }}
        >
          Gross Head Count
        </Typography>
        {renderTable(data, "Gross Head Count")}
      </Box>

      {/* Base-wise Sections */}
      {Object.entries(groupedData)
        .filter(([base]) => base !== "Gross Head Count")
        .map(([base, items]) => renderTable(items, base))}

      <DownloadPopup
        open={downloadOpen}
        onClose={onCloseDownload}
        data={data}
        columns={[
          { field: "Base", headerName: "Base" },
          { field: "CrewType", headerName: "Crew Type" },
          { field: "Rank", headerName: "Rank" },
          { field: "Fleet Type", headerName: "Fleet Type" },
          { field: "Head Count", headerName: "Head Count" },
        ]}
      />
    </Box>
  );
};

export default ReportTable;