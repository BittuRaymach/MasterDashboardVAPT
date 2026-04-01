import { Box, Paper, Typography } from "@mui/material";
import ReactApexChart from "react-apexcharts";
import { useMemo } from "react";

const OperationalChart = ({ hoursChartFilteredData }) => {
  const chartData = useMemo(() => {
    if (!hoursChartFilteredData || hoursChartFilteredData.length === 0) {
      return { options: {}, series: [] };
    }

    // Color palette for different months
    const monthColors = {
      'Jan': '#FF6B6B',
      'Feb': '#4ECDC4',
      'Mar': '#FFD166',
      'Apr': '#06D6A0',
      'May': '#118AB2',
      'Jun': '#073B4C',
      'Jul': '#EF476F',
      'Aug': '#FF9E6D',
      'Sep': '#83D0E9',
      'Oct': '#A05195',
      'Nov': '#D45087',
      'Dec': '#F95D6A'
    };

    // Process data to organize by month and type
    const processedData = hoursChartFilteredData.reduce((acc, item) => {
      const date = new Date(item.MonthYear);
      const monthYear = date.toLocaleString('default', { month: 'short', year: '2-digit' });
      const monthYearKey = item.MonthYear; // Keep original YYYY-MM format for sorting
      const monthName = date.toLocaleString('default', { month: 'short' });

      if (!acc[monthYearKey]) {
        acc[monthYearKey] = {
          displayName: monthYear,
          monthName: monthName,
          year: date.getFullYear(),
          monthNumber: date.getMonth(),
          FD: {},
          CC: {}
        };
      }

      if (item.CrewType === 'FD') {
        if (!acc[monthYearKey].FD[item.FleetType]) {
          acc[monthYearKey].FD[item.FleetType] = {
            published: [],
            checkout: [],
            active: []
          };
        }
        if (item.Pub_Hours > 0) {
          acc[monthYearKey].FD[item.FleetType].published.push(item.Pub_Hours);
        }
        if (item["Act > 10_Hours"] > 0) {
          acc[monthYearKey].FD[item.FleetType].checkout.push(item["Act > 10_Hours"]);
        }
        if (item.Active_Hours > 0) {
          acc[monthYearKey].FD[item.FleetType].active.push(item.Active_Hours);
        }
      } else if (item.CrewType === 'CC') {
        if (!acc[monthYearKey].CC[item.FleetType]) {
          acc[monthYearKey].CC[item.FleetType] = {
            published: [],
            checkout: [],
            active: []
          };
        }
        if (item.Pub_Hours > 0) {
          acc[monthYearKey].CC[item.FleetType].published.push(item.Pub_Hours);
        }
        if (item["Act > 10_Hours"] > 0) {
          acc[monthYearKey].CC[item.FleetType].checkout.push(item["Act > 10_Hours"]);
        }
        if (item.Active_Hours > 0) {
          acc[monthYearKey].CC[item.FleetType].active.push(item.Active_Hours);
        }
      }

      return acc;
    }, {});

    // Sort months chronologically by year and month number
    const sortedMonthKeys = Object.keys(processedData).sort((a, b) => {
      const dateA = new Date(a);
      const dateB = new Date(b);
      return dateA - dateB;
    });

    // Convert processed data into series format
    const categories = [];
    const publishedData = [];
    const checkoutData = [];
    const activeData = [];
    const groups = [];
    const groupColors = [];
    let currentGroup = { title: '', cols: 0 };

    sortedMonthKeys.forEach(monthYearKey => {
      const monthData = processedData[monthYearKey];
      const displayMonthYear = monthData.displayName;
      const monthName = monthData.monthName;

      // Handle FD data
      Object.entries(monthData.FD).forEach(([fleet, data]) => {
        categories.push(`${fleet}`);
        
        const avgPublished = data.published.length > 0 
          ? data.published.reduce((a, b) => a + b, 0) / data.published.length 
          : 0;
        const avgCheckout = data.checkout.length > 0 
          ? data.checkout.reduce((a, b) => a + b, 0) / data.checkout.length 
          : 0;
        const avgActive = data.active.length > 0 
          ? data.active.reduce((a, b) => a + b, 0) / data.active.length 
          : 0;
        
        publishedData.push(avgPublished);
        checkoutData.push(avgCheckout);
        activeData.push(avgActive);
        currentGroup.cols++;
      });
      
      if (currentGroup.cols > 0) {
        currentGroup.title = `FD ${displayMonthYear}`;
        groups.push({ ...currentGroup });
        groupColors.push(monthColors[monthName] || '#000000');
        currentGroup = { title: '', cols: 0 };
      }

      // Handle CC data
      Object.entries(monthData.CC).forEach(([fleet, data]) => {
        categories.push(`${fleet}`);
        
        const avgPublished = data.published.length > 0 
          ? data.published.reduce((a, b) => a + b, 0) / data.published.length 
          : 0;
        const avgCheckout = data.checkout.length > 0 
          ? data.checkout.reduce((a, b) => a + b, 0) / data.checkout.length 
          : 0;
        const avgActive = data.active.length > 0 
          ? data.active.reduce((a, b) => a + b, 0) / data.active.length 
          : 0;
        
        publishedData.push(avgPublished);
        checkoutData.push(avgCheckout);
        activeData.push(avgActive);
        currentGroup.cols++;
      });
      
      if (currentGroup.cols > 0) {
        currentGroup.title = `CC ${displayMonthYear}`;
        groups.push({ ...currentGroup });
        groupColors.push(monthColors[monthName] || '#000000');
        currentGroup = { title: '', cols: 0 };
      }
    });

    const options = {
      chart: {
        type: "bar",
        height: 400,
        toolbar: {
          show: false
        }
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "65%",
          borderRadius: 4,
          dataLabels: {
            position: "top"
          }
        }
      },
      dataLabels: {
        enabled: true,
        formatter: function (val) {
          return val.toFixed(1);
        },
        offsetY: -20,
        style: {
          fontSize: "12px",
          colors: ["#304758"]
        }
      },
      stroke: {
        show: true,
        width: [0, 0, 0],
        colors: ["transparent"]
      },
      xaxis: {
        categories: categories,
        group: {
          style: {
            fontSize: "18px",
            fontWeight: 600,
            colors: groupColors // Use different colors for each month group
          },
          groups: groups
        },
        labels: {
          style: {
            fontSize: "14px",
            fontWeight: 600
          },
          rotate: -45
        }
      },
      yaxis: {
        min: 0,
        max: 100,
        tickAmount: 5,
        labels: {
          formatter: function (val) {
            return val.toFixed(0);
          }
        }
      },
      // Different colors for each series (Published, Checkout, Active)
      colors: ["#00c1d4", "#005FAA", "#FA6209"],
      series: [
        {
          name: "Published",
          data: publishedData
        },
        {
          name: "Checkout",
          data: checkoutData
        },
        {
          name: "Active",
          data: activeData
        }
      ],
      annotations: {
        yaxis: [
          {
            y: 80,
            strokeDashArray: 10,
            borderColor: "#b22222",
            borderWidth: 2,
            label: {
              text: "Active Target 80",
              offsetX: -20,
              position: "right",
              style: {
                padding: 0,
                fontSize: "16px",
                color: "#b22222",
                fontWeight: "bold",
                fontFamily: "Montserrat",
              }
            }
          },
          {
            y: 65,
            strokeDashArray: 10,
            borderColor: "#00695c",
            borderWidth: 2,
            label: {
              text: "Checkout Target 65",
              offsetX: -20,
              position: "right",
              style: {
                padding: 0,
                fontSize: "14px",
                color: "#00695c",
                fontWeight: "bold",
                fontFamily: "Montserrat",
              }
            }
          }
        ]
      },
      grid: {
        borderColor: "#f1f1f1"
      },
      legend: {
        position: "top",
        horizontalAlign: "center",
        offsetY: 0,
        fontSize: "16px",
        fontWeight: "bold",
        markers: {
          width: 12,
          height: 12,
          strokeWidth: 0,
          radius: 12,
          offsetX: -3
        },
        itemMargin: {
          horizontal: 20,
          vertical: 8
        }
      },
      tooltip: {
        shared: true,
        intersect: false,
        y: {
          formatter: function (val) {
            return val.toFixed(1) + " Hours";
          }
        }
      }
    };

    return { options, series: options.series };
  }, [hoursChartFilteredData]);

  return (
    <Paper
      sx={{
        p: 3,
        // marginLeft: 2,
        borderRadius: 2,
        mb: 3,
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)"
      }}
    >
      <Typography
        variant="h6"
        sx={{ mb: 2, fontFamily: "Montserrat", fontWeight: "bold" }}
      >
        Operational Statistics
      </Typography>
      <Box sx={{ height: 700, width: "100%" }}>
        <ReactApexChart
          options={chartData.options}
          series={chartData.series}
          type="bar"
          height="100%"
        />
      </Box>
    </Paper>
  );
};

export default OperationalChart;