import { useState, useEffect } from "react";
import Chart from "react-apexcharts";
import ChartSkeleton from "./ChartSkeleton";
import AnimatedNoData from "./AnimatedNoData";

const colors = {
  primary: "#3f51b5",
  secondary: "#f50057",
  accent: "#ff9800",
  text: "#37474f",
  white: "#ffffff",
  cardHeader: "#5c6bc0",
  background: "#f8fafc",
};

// Generate a palette of distinct colors
const generateColorPalette = (count) => {
  const baseColors = [
    "#3f51b5", "#f50057", "#ff9800", "#4caf50", "#00bcd4",
    "#9c27b0", "#e91e63", "#ff5722", "#795548", "#607d8b",
    "#ffeb3b", "#8bc34a", "#009688", "#03a9f4", "#673ab7",
    "#ff9800", "#ff5722", "#795548", "#607d8b", "#e91e63"
  ];
  
  const palette = [];
  for (let i = 0; i < count; i++) {
    palette.push(baseColors[i % baseColors.length]);
  }
  return palette;
};

const CriticalAirfieldsChart = ({ data, onClick, isLoading }) => {
  const [chartOptions, setChartOptions] = useState({});
  const [chartSeries, setChartSeries] = useState([]);

  useEffect(() => {
    if (!data || isLoading) return;

    // Process individual airfields data
    const individualLabels = data.individual?.labels || [];
    const individualData = data.individual?.datasets?.[0]?.data || [];
    const individualTooltipData = data.individual?.tooltipData || [];

    // Process intersection data
    const intersectionLabels = data.intersection?.labels || [];
    const intersectionData = data.intersection?.datasets?.[0]?.data || [];
    const intersectionTooltipData = data.intersection?.tooltipData || [];

    // Combine individual and intersection data
    const allLabels = [...individualLabels, ...intersectionLabels];
    const allData = [...individualData, ...intersectionData];
    const allTooltipData = [...individualTooltipData, ...intersectionTooltipData];
    
    // Create chart data with metadata for click handling
    const chartData = allLabels.map((label, index) => {
      const isIndividual = index < individualLabels.length;
      return {
        x: label,
        y: allData[index],
        count: allData[index],
        percentage: allTooltipData[index]?.percentage || 0,
        airfield: isIndividual ? label : null,
        sets: isIndividual ? [label] : allTooltipData[index]?.sets || [],
        type: isIndividual ? "individual" : "intersection"
      };
    });

    // Check if we have any data
    const hasData = allData.some(value => value > 0);

    // Generate color palette - one color per bar
    const chartColors = generateColorPalette(allLabels.length);

    // Chart options for horizontal bar chart
    setChartOptions({
      chart: {
        type: "bar",
        height: 300,
        fontFamily: "Montserrat",
        events: {
          dataPointSelection: (event, chartContext, config) => {
            if (!hasData) return;
            const dataIndex = config.dataPointIndex;
            const item = chartData[dataIndex];
            
            onClick({ 
              airfields: item.type === "individual" ? [item.airfield] : item.sets,
              isIntersection: item.type === "intersection",
              tooltipData: [item],
              label: item.x
            });
          },
        },
      },
      plotOptions: {
        bar: {
          horizontal: true,
          barHeight: '70%',
          distributed: true,
          borderRadius: 4,
          dataLabels: {
            position: 'top'
          }
        }
      },
      dataLabels: {
        enabled: hasData,
        style: {
          fontSize: "11px",
          fontWeight: "bold",
          colors: [colors.text]
        },
        formatter: function (val, opts) {
          if (!hasData) return "";
          const item = chartData[opts.dataPointIndex];
          return `${val} (${item.percentage}%)`;
        },
        offsetX: 30
      },
      tooltip: {
        enabled: hasData,
        theme: "dark",
        style: {
          fontSize: "12px",
          fontFamily: "Montserrat"
        },
        y: {
          formatter: (val, opts) => {
            const item = chartData[opts.dataPointIndex];
            return `Count: ${item.count}<br>Percentage: ${item.percentage}%`;
          }
        }
      },
      legend: {
        show: true,
        position: "top",
        horizontalAlign: "center",
        offsetY: 0,
        fontSize: "11px",
        fontFamily: "Montserrat",
        labels: {
          colors: colors.text,
          useSeriesColors: true
        },
        markers: {
          width: 12,
          height: 12,
          radius: 0
        },
        itemMargin: {
          horizontal: 8,
          vertical: 5
        }
      },
      colors: chartColors,
      title: {
        text: "Critical Sectors",
        align: "center",
        margin: 10,
        offsetX: 0,
        offsetY: 0,
        floating: false,
        style: {
          fontSize: "16px",
          fontWeight: "bold",
          fontFamily: "Montserrat",
          color: colors.text
        }
      },
      xaxis: {
        categories: allLabels,
        labels: {
          show: false
        },
        axisBorder: {
          show: false
        },
        axisTicks: {
          show: false
        }
      },
      yaxis: {
        labels: {
          style: {
            colors: "#000",
            fontSize: '12px',
            fontFamily: 'Montserrat',
            fontWeight: 'bold'
          },
          maxWidth: 150,
          minWidth: 100
        }
      },
      grid: {
        borderColor: 'rgba(0, 0, 0, 0.1)',
        strokeDashArray: 3,
        xaxis: {
          lines: {
            show: false
          }
        },
        yaxis: {
          lines: {
            show: true
          }
        }
      },
      responsive: [
        {
          breakpoint: 768,
          options: {
            plotOptions: {
              bar: {
                barHeight: '60%'
              }
            },
            dataLabels: {
              style: {
                fontSize: "9px"
              },
              offsetX: 20
            },
            yaxis: {
              labels: {
                style: {
                  fontSize: '10px'
                },
                maxWidth: 100,
                minWidth: 80
              }
            },
            legend: {
              fontSize: "9px",
              markers: {
                width: 10,
                height: 10
              },
              itemMargin: {
                horizontal: 5,
                vertical: 3
              }
            }
          }
        }
      ]
    });

    // Set series data for bar chart
    setChartSeries([{
      name: 'Qualified Crew',
      data: chartData
    }]);
  }, [data, isLoading, onClick]);

  if (isLoading) return <ChartSkeleton />;

  // Check if we have any data
  const hasData = data.individual?.datasets?.[0]?.data?.some(value => value > 0) || 
                 data.intersection?.datasets?.[0]?.data?.some(value => value > 0);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        height: "100%",
        width: "100%",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        borderRadius: 8,
        padding: 8,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {hasData && chartSeries.length > 0 ? (
          <div style={{ flex: 1 }}>
            <Chart
              options={chartOptions}
              series={chartSeries}
              type="bar"
              height="100%"
            />
          </div>
        ) : (
          <AnimatedNoData message="Critical Sector Data Fetching..." />
        )}
      </div>
    </div>
  );
};

export default CriticalAirfieldsChart;