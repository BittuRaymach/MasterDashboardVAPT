import { useState, useEffect } from "react";
import ReactApexChart from "react-apexcharts";
import { Box, CircularProgress, Typography, Button, Grid } from "@mui/material";

const NonAvailabilityNoavBarChart = ({ filteredData, status }) => {
  const [chartState, setChartState] = useState({
    series: [],
    options: {
      chart: {
        type: "bar",
        height: "100%",
        id: "dynamic-bar-chart"
      },
      plotOptions: {
        bar: {
          horizontal: false
        }
      },
      dataLabels: {
        enabled: true,
        formatter: (value) => value,
        style: {
          colors: ["#000"], // Set data label color
          fontSize: "12px",
          fontWeight: "bold",
          fontFamily: "Montserrat"
        }
      },
      xaxis: {
        categories: [],
        labels: {
          style: {
            colors: ["#000000"], // Set axis label color
            fontSize: "16px",
            fontWeight: "bold",
            fontFamily: "Montserrat"
          }
        }
      },
      yaxis: {
        stepSize: "2",
        labels: {
          show: false,
          style: {
            colors: ["#000"] // Set axis label color
          }
        }
      },
      colors: [] // Will be set dynamically
    }
  });

  const [baseCounts, setBaseCounts] = useState([]);
  const [selectedBase, setSelectedBase] = useState(null);

  // Function to count occurrences and return top 5 activities
  const getTopActivitiesForBase = (data, baseName) => {
    // Filter the data for the selected base
    const baseData = data.filter((item) => item.CrewBase === baseName);

    // Count activity occurrences
    const activityCount = baseData.reduce((acc, { Activity_Code }) => {
      if (Activity_Code) {
        acc[Activity_Code] = (acc[Activity_Code] || 0) + 1;
      }
      return acc;
    }, {});

    // Get top 5 activities sorted by count
    const sortedActivities = Object.entries(activityCount)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    return sortedActivities;
  };

  useEffect(() => {
    if (!filteredData || filteredData.length === 0) {
      setChartState((prevState) => ({
        ...prevState,
        series: [],
        options: {
          ...prevState.options,
          xaxis: {
            ...prevState.options.xaxis,
            categories: []
          }
        }
      }));
      return;
    }

    // Remove duplicates based on CrewID
    const uniqueData = Array.from(
      new Map(filteredData.map((item) => [item.CrewID, item])).values()
    );

    // Count occurrences of each unique crew base
    const crewBaseCount = uniqueData.reduce((acc, { CrewBase }) => {
      if (CrewBase) {
        acc[CrewBase] = (acc[CrewBase] || 0) + 1;
      }
      return acc;
    }, {});

    // Prepare data for the initial chart
    const sortedCrewBaseEntries = Object.entries(crewBaseCount).sort(
      ([, countA], [, countB]) => countB - countA
    ); // Sort by count descending

    const crewBaseNames = sortedCrewBaseEntries.map(([base]) => base);
    const baseCounts = sortedCrewBaseEntries.map(([, count]) => count);

    setBaseCounts(sortedCrewBaseEntries);

    setChartState((prevState) => ({
      ...prevState,
      series: [{ name: "Crew Base Count", data: baseCounts }],
      options: {
        ...prevState.options,
        xaxis: {
          ...prevState.options.xaxis,
          categories: crewBaseNames
        },
        colors: baseCounts.map(
          (_, index) =>
            ["#3B93A5", "#F7B844", "#ADD8C7", "#EC3C65", "#CDD7B6"][index % 5]
        ) // Dynamically set colors for bars
      }
    }));
  }, [filteredData]);

  const handleBaseClick = (baseName) => {
    if (selectedBase === baseName) {
      setSelectedBase(null);
      setChartState((prevState) => ({
        ...prevState,
        series: [],
        options: {
          ...prevState.options,
          xaxis: {
            ...prevState.options.xaxis,
            categories: []
          }
        }
      }));
    } else {
      setSelectedBase(baseName);

      // Get top 5 activities for the clicked base
      const topActivities = getTopActivitiesForBase(filteredData, baseName);
      const activityNames = topActivities.map((activity) => activity.name);
      const activityCounts = topActivities.map((activity) => activity.value);

      setChartState((prevState) => ({
        ...prevState,
        series: [{ name: "Activity Count", data: activityCounts }],
        options: {
          ...prevState.options,
          xaxis: {
            ...prevState.options.xaxis,
            categories: activityNames
          },
          colors: activityCounts.map(
            (_, index) =>
              ["#3B93A5", "#F7B844", "#ADD8C7", "#EC3C65", "#CDD7B6"][index % 5]
          ) // Dynamically set colors for bars
        }
      }));
    }
  };

  return (
    <Box
      sx={{
        boxShadow: 8,
        height: "50vh",
        display: "flex",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        padding: 2,
        borderRadius: "20px",
      }}
    >
      {/* Left Panel: Base Names with Counts */}
      <Box
        sx={{
          width: selectedBase ? "40%" : "100%",
          paddingRight: 2,
          overflowY: "auto",
          borderRight: selectedBase ? "1px solid #ddd" : "none"
        }}
      >
        <Grid container spacing={1}>
          {baseCounts.map(([base, count]) => (
            <Grid size={{ xs:6 }} key={base}>
              <Button
                variant={selectedBase === base ? "contained" : "outlined"}
                fullWidth
                sx={{
                  height: "38px", // Set a fixed height for all buttons
                  backgroundColor:
                    selectedBase === base ? "#FFA500" : "#f0f0f0", // Set background color
                  color: selectedBase === base ? "#fff" : "#000", // Set text color
                  fontFamily: "Montserrat", // Font for the buttons
                  borderRadius: "5px", // Rounded corners
                  boxShadow:
                    selectedBase === base
                      ? "0 4px 8px rgba(0, 0, 0, 0.2)"
                      : "none"
                }}
                onClick={() => handleBaseClick(base)}
                onDoubleClick={() => handleBaseClick(base)}
              >
                {base} ({count})
              </Button>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Right Panel: Chart */}
      {selectedBase && (
        <Box sx={{ width: "60%", paddingLeft: 2 }}>
          {status === "loading" ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%"
              }}
            >
              <CircularProgress
                thickness={5}
                size={100}
                sx={{ color: "#ff6423" }}
              />
            </Box>
          ) : !filteredData || filteredData.length === 0 ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%"
              }}
            >
              <Typography
                variant="h6"
                color="textSecondary"
                sx={{
                  textAlign: "center",
                  fontFamily: "Montserrat"
                }}
              >
                No Data Available
              </Typography>
            </Box>
          ) : (
            <ReactApexChart
              options={chartState.options}
              series={chartState.series}
              type="bar"
              height="100%"
              width="100%"
            />
          )}
        </Box>
      )}
    </Box>
  );
};

export default NonAvailabilityNoavBarChart;

// import { useState, useEffect } from "react";
// import ReactApexChart from "react-apexcharts";
// import { Box, CircularProgress, Typography } from "@mui/material";

// const NonAvailabilityNoavBarChart = ({ filteredData, status }) => {
//   const [chartState, setChartState] = useState({
//     series: [],
//     options: {
//       chart: {
//         stacked: true,
//         type: "bar",
//         height: "100%"
//       },
//       plotOptions: {
//         bar: {
//           horizontal: false
//         }
//       },
//       dataLabels: {
//         enabled: true,
//         formatter: (value) => value,
//         style: {
//           colors: ["#000"], // Set data label color
//           fontSize: "12px",
//           fontWeight: "bold",
//           fontFamily: "Montserrat"
//         }
//       },
//       xaxis: {
//         categories: [], // CrewBase names will go here
//         labels: {
//           style: {
//             colors: ["#000"], // Set axis label color
//             fontSize: "12px",
//             fontFamily: "Montserrat"
//           }
//         }
//       },
//       yaxis: {
//         stepSize: "2",
//         show: false,
//         labels: {
//           style: {
//             colors: ["#000"] // Set axis label color
//           }
//         }
//       },
//       colors: [] // Colors for each stacked segment
//     }
//   });

//     const [baseCounts, setBaseCounts] = useState([]);
//   console.log("baseCounts", baseCounts);
//     useEffect(() => {
//       if (!filteredData || filteredData.length === 0) {
//         setChartState((prevState) => ({
//           ...prevState,
//           series: [],
//           options: {
//             ...prevState.options,
//             xaxis: {
//               ...prevState.options.xaxis,
//               categories: []
//             }
//           }
//         }));
//         return;
//       }

//       // Remove duplicates based on CrewID
//       const uniqueData = Array.from(
//         new Map(filteredData.map((item) => [item.CrewID, item])).values()
//       );

//       // Count occurrences of each unique crew base
//       const crewBaseCount = uniqueData.reduce((acc, { CrewBase }) => {
//         if (CrewBase) {
//           acc[CrewBase] = (acc[CrewBase] || 0) + 1;
//         }
//         return acc;
//       }, {});

//       // Prepare data for the initial chart
//       const sortedCrewBaseEntries = Object.entries(crewBaseCount).sort(
//         ([, countA], [, countB]) => countB - countA
//       ); // Sort by count descending

//       const crewBaseNames = sortedCrewBaseEntries.map(([base]) => base);
//       const baseCounts = sortedCrewBaseEntries.map(([, count]) => count);

//       setBaseCounts(sortedCrewBaseEntries);

//       setChartState((prevState) => ({
//         ...prevState,
//         series: [{ name: "Crew Base Count", data: baseCounts }],
//         options: {
//           ...prevState.options,
//           xaxis: {
//             ...prevState.options.xaxis,
//             categories: crewBaseNames
//           }
//         }
//       }));
//     }, [filteredData]);

//   useEffect(() => {
//     // If `filteredData` is empty or undefined, reset the chart
//     if (!filteredData || filteredData.length === 0) {
//       setChartState((prevState) => ({
//         ...prevState,
//         series: [],
//         options: {
//           ...prevState.options,
//           xaxis: {
//             ...prevState.options.xaxis,
//             categories: []
//           }
//         }
//       }));
//       return;
//     }

//     // Group by CrewBase and count occurrences of each Activity_Code
//     const groupedData = filteredData.reduce(
//       (acc, { CrewBase, Activity_Code }) => {
//         if (!CrewBase) return acc;

//         if (!acc[CrewBase]) {
//           acc[CrewBase] = {};
//         }
//         if (!acc[CrewBase][Activity_Code]) {
//           acc[CrewBase][Activity_Code] = 0;
//         }
//         acc[CrewBase][Activity_Code]++;
//         return acc;
//       },
//       {}
//     );

//     // Prepare data for the bar chart
//     const sortedCrewBaseEntries = Object.entries(groupedData).map(
//       ([CrewBase, activityCounts]) => {
//         // Sort activity counts for each base and get top 5
//         const sortedCounts = Object.entries(activityCounts)
//           .sort(([, a], [, b]) => b - a)
//           .slice(0, 5)
//           .map(([Activity_Code, count]) => ({ Activity_Code, count }));
//         return { CrewBase, sortedCounts };
//       }
//     );

//     // Set up categories (x-axis) and series data
//     const crewBaseNames = sortedCrewBaseEntries.map((entry) => entry.CrewBase);
//     const topActivityCounts = sortedCrewBaseEntries.map(
//       (entry) => entry.sortedCounts
//     );

//     // Generate the series data (each CrewBase has its own series for top counts)
//     const series = [];
//     const maxTopCounts = 5; // We only want the top 5 counts

//     for (let i = 0; i < maxTopCounts; i++) {
//       series.push({
//         name: `Top ${i + 1}`,
//         data: topActivityCounts.map((counts) => counts[i]?.count || 0) // Fill missing data with 0
//       });
//     }

//     // Generate unique colors for each segment (Top 1, Top 2, etc.)
//     const generateColors = (count) => {
//       const colors = [
//         "#3B93A5",
//         "#F7B844",
//         "#ADD8C7",
//         "#EC3C65",
//         "#CDD7B6",
//         "#C1F666",
//         "#D43F97",
//         "#1E5D8C",
//         "#421243",
//         "#7F94B0",
//         "#EF6537",
//         "#C0ADDB",
//         "#F08080",
//         "#8A2BE2",
//         "#FF7F50",
//         "#FFD700",
//         "#00FA9A",
//         "#8B0000",
//         "#00CED1",
//         "#9400D3",
//         "#5F9EA0",
//         "#FF69B4",
//         "#98FB98",
//         "#FF4500",
//         "#4682B4",
//         "#7FFF00",
//         "#DC143C",
//         "#6495ED",
//         "#F5DEB3",
//         "#7B68EE",
//         "#FF6347",
//         "#008080",
//         "#6A5ACD",
//         "#8FBC8F",
//         "#A52A2A",
//         "#40E0D0",
//         "#D2691E",
//         "#BDB76B",
//         "#00008B",
//         "#FF00FF",
//         "#00FF7F",
//         "#BA55D3",
//         "#DDA0DD",
//         "#4B0082",
//         "#CD5C5C",
//         "#00BFFF",
//         "#B8860B"
//       ];
//       return colors.slice(0, count); // Ensure we have enough colors
//     };

//     const colors = generateColors(series.length);

//     // Update the chart state with the new data
//     setChartState((prevState) => ({
//       ...prevState,
//       series,
//       options: {
//         ...prevState.options,
//         xaxis: {
//           ...prevState.options.xaxis,
//           categories: crewBaseNames
//         },
//         colors // Add the generated colors
//       }
//     }));
//   }, [filteredData]);

//   return (
//     <Box
//       sx={{
//         boxShadow: 8,
//         height: "38vh",
//         width: "100%",
//         background: "linear-gradient(135deg, #FDE2D9, #F5E3DC, #C7E8F1)",
//         padding: 2
//       }}
//     >
//       {status === "loading" ? (
//         <Box
//           sx={{
//             display: "flex",
//             justifyContent: "center",
//             alignItems: "center",
//             height: "100%"
//           }}
//         >
//           <CircularProgress
//             thickness={5}
//             size={100}
//             sx={{ color: "#ff6423" }}
//           />
//         </Box>
//       ) : !filteredData || filteredData.length === 0 ? (
//         <Box
//           sx={{
//             display: "flex",
//             justifyContent: "center",
//             alignItems: "center",
//             height: "100%"
//           }}
//         >
//           <Typography
//             variant="h6"
//             color="textSecondary"
//             sx={{
//               textAlign: "center",
//               fontFamily: "Montserrat"
//             }}
//           >
//             No Data Available
//           </Typography>
//         </Box>
//       ) : (
//         <ReactApexChart
//           options={chartState.options}
//           series={chartState.series}
//           type="bar"
//           height="100%"
//           width="100%"
//         />
//       )}
//     </Box>
//   );
// };

// export default NonAvailabilityNoavBarChart;
