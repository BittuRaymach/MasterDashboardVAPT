import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
} from "@mui/material";
import ReactApexChart from "react-apexcharts";

// No Data Message Component
const NoDataMessage = () => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      height: 350,
      p: 3,
      textAlign: "center",
    }}
  >
    <Typography
      variant="h6"
      sx={{
        color: "#6b7280",
        fontWeight: 600,
        mb: 1,
      }}
    >
      No Data Available
    </Typography>
    <Typography
      variant="body2"
      sx={{
        color: "#9ca3af",
      }}
    >
      There is no data to display for this chart at the moment.
    </Typography>
  </Box>
);

// Helper function to check if chart has data
const hasChartData = (series) => {
  if (!series || series.length === 0) return false;
  
  // Check if any series has non-empty data
  return series.some(s => 
    s.data && 
    s.data.length > 0 && 
    s.data.some(value => value !== null && value !== undefined)
  );
};

// ********** AnalyticsCharts Component **********
const AnalyticsCharts = ({ 
  utilizationChartOptions, 
  utilizationChartSeries, 
  timeDistributionChartOptions, 
  timeDistributionChartSeries, 
  conversionChartOptions, 
  conversionChartSeries, 
  trendChartOptions, 
  trendChartSeries 
}) => {
  // Check if each chart has data
  const hasUtilizationData = hasChartData(utilizationChartSeries);
  const hasTimeDistributionData = hasChartData(timeDistributionChartSeries);
  const hasConversionData = hasChartData(conversionChartSeries);
  const hasTrendData = hasChartData(trendChartSeries);

  return (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      {/* Chart 1 - Standby Utilization */}
      <Grid md={3} size={{ xs: 12, md: 3 }}>
        <Card
          sx={{
            height: "100%",
            boxShadow: 4,
            borderRadius: 3,
            background:
              "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{
                mb: 3,
                textAlign: "center",
                color: "#1f2937",
                textShadow: "1px 1px 2px rgba(0,0,0,0.2)",
              }}
            >
              Standby Utilization
            </Typography>
            <Box sx={{ height: 350 }}>
              {hasUtilizationData ? (
                <ReactApexChart
                  options={utilizationChartOptions}
                  series={utilizationChartSeries}
                  type="bar"
                  height={350}
                />
              ) : (
                <NoDataMessage />
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>
      
      {/* Chart 2 - Standby Time Distribution */}
      <Grid md={3} size={{ xs: 12, md: 3 }}>
        <Card
          sx={{
            height: "100%",
            boxShadow: 4,
            borderRadius: 3,
            background:
              "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{
                mb: 3,
                textAlign: "center",
                color: "#1f2937",
                textShadow: "1px 1px 2px rgba(0,0,0,0.2)",
              }}
            >
              Standby Time Distribution
            </Typography>
            <Box sx={{ height: 350 }}>
              {hasTimeDistributionData ? (
                <ReactApexChart
                  options={timeDistributionChartOptions}
                  series={timeDistributionChartSeries}
                  type="bar"
                  height={350}
                />
              ) : (
                <NoDataMessage />
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>
      
      {/* Chart 3 - Standby Conversion */}
      <Grid md={3} size={{ xs: 12, md: 3 }}>
        <Card
          sx={{
            height: "100%",
            boxShadow: 4,
            borderRadius: 3,
            background:
              "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{
                mb: 3,
                textAlign: "center",
                color: "#1f2937",
                textShadow: "1px 1px 2px rgba(0,0,0,0.2)",
              }}
            >
              Standby Conversion
            </Typography>
            <Box sx={{ height: 350 }}>
              {hasConversionData ? (
                <ReactApexChart
                  options={conversionChartOptions}
                  series={conversionChartSeries}
                  type="bar"
                  height={350}
                />
              ) : (
                <NoDataMessage />
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>
      
      {/* Chart 4 - Daily Standby Utilization Trend */}
      <Grid md={3} size={{ xs: 12, md: 3 }}>
        <Card
          sx={{
            height: "100%",
            boxShadow: 4,
            borderRadius: 3,
            background:
              "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{
                mb: 3,
                textAlign: "center",
                color: "#1f2937",
                textShadow: "1px 1px 2px rgba(0,0,0,0.2)",
              }}
            >
              Daily Standby Utilization Trend
            </Typography>
            <Box sx={{ height: 350 }}>
              {hasTrendData ? (
                <ReactApexChart
                  options={trendChartOptions}
                  series={trendChartSeries}
                  type="line"
                  height={350}
                />
              ) : (
                <NoDataMessage />
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default AnalyticsCharts;