import { Card, CardContent, Typography, Box, Grid, CircularProgress } from '@mui/material';
import ReactApexChart from 'react-apexcharts';

const TrendChart = ({ filteredData, loading }) => {
  // Handle loading state
  if (loading) {
    return (
      <Card
        sx={{
          background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fb 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          borderRadius: '16px',
          border: '1px solid rgba(0, 0, 0, 0.05)',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            background: 'linear-gradient(135deg, #3f51b5 0%, #303f9f 100%)',
            p: 2,
            color: 'white',
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: '1rem',
              fontFamily: 'Montserrat',
            }}
          >
            Non Availability Trends - PLANNED vs ACTUAL
          </Typography>
        </Box>
        <CardContent
          sx={{
            p: 3,
            background: '#fafafa',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: 300,
          }}
        >
          <CircularProgress size={40} thickness={4} />
        </CardContent>
      </Card>
    );
  }

  // Handle no data state
  if (!filteredData || filteredData.length === 0) {
    return (
      <Card
        sx={{
          background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fb 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          borderRadius: '16px',
          border: '1px solid rgba(0, 0, 0, 0.05)',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            background: 'linear-gradient(135deg, #3f51b5 0%, #303f9f 100%)',
            p: 2,
            color: 'white',
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: '1rem',
              fontFamily: 'Montserrat',
            }}
          >
            Non Availability Trends - PLANNED vs ACTUAL
          </Typography>
        </Box>
        <CardContent
          sx={{
            p: 3,
            background: '#fafafa',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: 300,
          }}
        >
          <Typography
            variant="h6"
            sx={{
              color: '#666',
              fontFamily: 'Montserrat',
              textAlign: 'center',
            }}
          >
            No data available for the selected filters
          </Typography>
        </CardContent>
      </Card>
    );
  }

  // Format date to "22 Sept" format
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' });
    return `${day} ${month}`;
  };

  // Process data for the chart
  const processChartData = () => {
    // Group data by date
    const groupedData = {};

    filteredData.forEach((item) => {
      if (!item.date) return;

      const date = item.date;
      if (!groupedData[date]) {
        groupedData[date] = { actual: 0, planned: 0 };
      }

      if (item.DataType && item.DataType.trim() === 'A') {
        groupedData[date].actual += item.Counts || 0;
      } else if (item.DataType && item.DataType.trim() === 'P') {
        groupedData[date].planned += item.Counts || 0;
      }
    });

    // Sort dates
    const sortedDates = Object.keys(groupedData).sort();

    // Prepare chart data
    const labels = sortedDates.map((date) => formatDate(date));
    const actualData = sortedDates.map((date) => groupedData[date].actual);
    const plannedData = sortedDates.map((date) => groupedData[date].planned);

    return { labels, actualData, plannedData, originalDates: sortedDates };
  };

  const { labels, actualData, plannedData, originalDates } = processChartData();

  // Check if we have only one day of data
  const isSingleDay = labels.length === 1;

  // Calculate totals instead of averages
  const actualTotal = actualData.reduce((sum, val) => sum + val, 0);
  const plannedTotal = plannedData.reduce((sum, val) => sum + val, 0);

  // Prepare data for donut chart (single day)
  const donutSeries = [actualData[0], plannedData[0]];

  const donutOptions = {
    chart: {
      type: 'donut',
      height: 350,
    },
    labels: ['Actual', 'Planned'],
    colors: ['#f50057', '#4CAF50'],
    dataLabels: {
      enabled: false, // Disable all data labels including center
    },
    legend: {
      position: 'bottom',
      fontFamily: 'Montserrat',
    },
    tooltip: {
      theme: 'light',
      style: {
        fontFamily: 'Montserrat',
      },
    },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: false, // Ensure no labels in center
            name: {
              show: false,
            },
            value: {
              show: false,
            },
            total: {
              show: false,
            },
          },
        },
      },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
          legend: {
            position: 'bottom',
          },
        },
      },
    ],
  };

  // Prepare data for line chart (multiple days)
  const lineSeries = [
    {
      name: 'Actual',
      data: actualData,
      color: '#f50057',
    },
    {
      name: 'Planned',
      data: plannedData,
      color: '#4CAF50',
    },
  ];

  const lineOptions = {
    chart: {
      height: 350,
      type: 'line',
      zoom: {
        enabled: false,
      },
      fontFamily: 'Montserrat',
      toolbar: {
        show: true,
        tools: {
          download: false, // This hides the download/export options
          selection: false,
          zoom: true,
          zoomin: true,
          zoomout: true,
          pan: false,
          reset: true,
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: 'smooth',
      width: 3,
    },
    markers: {
      size: 5,
      strokeWidth: 2,
      hover: {
        size: 7,
      },
    },
    xaxis: {
      categories: labels,
      labels: {
        style: {
          fontFamily: 'Montserrat',
          fontSize: '11px',
          colors: '#666',
        },
      },
    },
    yaxis: {
      labels: {
        style: {
          fontFamily: 'Montserrat',
          fontSize: '11px',
          colors: '#666',
        },
      },
    },
    grid: {
      borderColor: '#f1f1f1',
    },
    legend: {
      position: 'top',
      horizontalAlign: 'center',
      fontFamily: 'Montserrat',
      fontSize: '12px',
      itemMargin: {
        horizontal: 10,
        vertical: 5,
      },
    },
    tooltip: {
      theme: 'light',
      style: {
        fontFamily: 'Montserrat',
      },
      x: {
        formatter: function (val, { dataPointIndex }) {
          return `Date: ${originalDates[dataPointIndex]}`;
        },
      },
    },
  };

  return (
    <Card
      sx={{
        background: '#fff',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        borderRadius: '16px',
        border: '1px solid rgba(0, 0, 0, 0.05)',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          background: 'linear-gradient(135deg, #3f51b5 0%, #303f9f 100%)',
          p: 2,
          color: 'white',
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            fontSize: '1rem',
            fontFamily: 'Montserrat',
            textAlign: 'center',
          }}
        >
          Non Availability Trends - PLANNED vs ACTUAL
        </Typography>
      </Box>
      <CardContent
        sx={{
          p: 3,
          background: 'linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)',
        }}
      >
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid size={{ xs: 6 }}>
            <Box
              sx={{
                p: 1.5,
                background: 'rgba(255, 107, 53, 0.1)',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  color: '#f50057',
                  fontSize: '0.8rem',
                  fontFamily: 'Montserrat',
                  fontWeight: 600,
                }}
              >
                Actual: {isSingleDay ? actualData[0] : actualTotal}
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Box
              sx={{
                p: 1.5,
                background: 'rgba(46, 134, 222, 0.1)',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  color: '#4CAF50',
                  fontSize: '0.8rem',
                  fontFamily: 'Montserrat',
                  fontWeight: 600,
                }}
              >
                Planned: {isSingleDay ? plannedData[0] : plannedTotal}
              </Typography>
            </Box>
          </Grid>
        </Grid>
        <Box sx={{ height: 400 }}>
          {isSingleDay ? (
            <ReactApexChart options={donutOptions} series={donutSeries} type="donut" height={300} />
          ) : (
            <ReactApexChart options={lineOptions} series={lineSeries} type="line" height={300} />
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default TrendChart;
