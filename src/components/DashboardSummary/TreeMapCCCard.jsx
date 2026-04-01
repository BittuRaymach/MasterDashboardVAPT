import { useMemo } from "react";
import ReactApexChart from "react-apexcharts";
import { Box, CircularProgress, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

const TreeMapCCCard = ({ filteredData, status, title }) => {
  const navigate = useNavigate();

  // Compute series and totalCount using useMemo
  const { series, totalCount } = useMemo(() => {
    if (!filteredData?.length) {
      return {
        series: [{ data: [{ x: "No Data", y: 0 }] }],
        totalCount: 0,
      };
    }

    // Aggregate counts for unique Activity_Code
    const groupedDataMap = filteredData.reduce(
      (acc, { Activity_Code, Counts }) => {
        if (Activity_Code && typeof Counts === "number") {
          if (acc[Activity_Code]) {
            acc[Activity_Code] += Counts;
          } else {
            acc[Activity_Code] = Counts;
          }
        }
        return acc;
      },
      {}
    );

    // Convert to array and handle "Other" category
    let otherCount = 0;
    const groupedData = Object.entries(groupedDataMap).reduce(
      (acc, [code, count]) => {
        if (count < 3) {
          otherCount += count;
        } else {
          acc.push({ x: code, y: count });
        }
        return acc;
      },
      []
    );

    if (otherCount > 0) {
      groupedData.push({ x: "Other", y: otherCount });
    }

    // Sort by count in descending order
    groupedData.sort((a, b) => b.y - a.y);

    const total = groupedData.reduce((sum, item) => sum + item.y, 0);

    return {
      series: [
        { data: groupedData.length ? groupedData : [{ x: "No Data", y: 0 }] },
      ],
      totalCount: total,
    };
  }, [filteredData]);

  const options = {
    legend: {
      show: false,
    },
    chart: {
      type: "treemap",
      toolbar: {
        show: false,
      },
      animations: {
        speed: 500,
        dynamicAnimation: {
          enabled: false,
        },
      },
    },
    plotOptions: {
      treemap: {
        distributed: true,
        enableShades: false,
      },
    },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: "12px",
        fontWeight: "bold",
        colors: ["#FFFFFF"],
        fontFamily: "Montserrat",
      },
      formatter: (_, { seriesIndex, dataPointIndex, w }) => {
        const data = w.config.series[seriesIndex].data[dataPointIndex];
        const label =
          data.x.length > 10 ? `${data.x.substring(0, 10)}...` : data.x;
        return `${label}: ${data.y}`;
      },
    },
  };

  const handleOnClick = () => {
    navigate("/non-availability-noav");
  };

  return (
    <Box
      sx={{
        boxShadow: 6,
        height: "auto",
        width: "100%",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        borderRadius: "8px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 1.5,
        position: "relative",
        cursor: "pointer",
      }}
      onClick={handleOnClick}
    >
      <Typography
        variant="h3"
        sx={{
          fontWeight: "bold",
          color: "#333",
          textAlign: "center",
          fontFamily: "Montserrat",
          fontSize: { xs: "13px", sm: "15px", md: "16px" },
        }}
      >
        {title}
      </Typography>

      {status === "loading" ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "80px",
          }}
        >
          <CircularProgress size={35} thickness={5} sx={{ color: "#ff6423" }} />
        </Box>
      ) : series[0]?.data[0]?.x === "No Data" && series[0]?.data[0]?.y === 0 ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "80px",
          }}
        >
          <Typography
            variant="body1"
            color="textSecondary"
            sx={{
              textAlign: "center",
              fontSize: { xs: "11px", sm: "13px", md: "14px" },
              fontFamily: "Montserrat",
            }}
          >
            No Data Available
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            width: "100%",
            height: "250px",
          }}
        >
          <ReactApexChart
            options={options}
            series={series}
            type="treemap"
            height="100%"
            width="100%"
          />
        </Box>
      )}

      <Typography
        variant="body2"
        sx={{
          position: "absolute",
          top: 6,
          right: 12,
          color: "#f12b2bff",
          fontWeight: "bold",
          fontSize: "12px",
          fontFamily: "Montserrat",
        }}
      >
        Total: {totalCount}
      </Typography>
    </Box>
  );
};

export default TreeMapCCCard;
