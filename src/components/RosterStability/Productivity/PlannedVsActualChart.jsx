import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  ButtonGroup,
  Paper,
} from '@mui/material';
import Chart from 'react-apexcharts';
import { Target } from 'lucide-react';
import DrillDownModal from '../DrillDown/DrillDownModal';

// Base data by fleet and rank
const baseDataByFleet = {
  B737: {
    captain: { planned: 2800, actual: 2650 },
    firstOfficer: { planned: 2400, actual: 2280 },
    seniorCabin: { planned: 1800, actual: 1720 },
    cabin: { planned: 2200, actual: 2080 },
  },
  A320F: {
    captain: { planned: 1600, actual: 1520 },
    firstOfficer: { planned: 1400, actual: 1330 },
    seniorCabin: { planned: 1000, actual: 940 },
    cabin: { planned: 1200, actual: 1140 },
  },
};

// Base data by base and rank
const baseDataByBase = {
  DEL: {
    captain: { planned: 1200, actual: 1140 },
    firstOfficer: { planned: 1000, actual: 950 },
    seniorCabin: { planned: 800, actual: 760 },
    cabin: { planned: 900, actual: 850 },
  },
  BOM: {
    captain: { planned: 1100, actual: 1045 },
    firstOfficer: { planned: 950, actual: 900 },
    seniorCabin: { planned: 700, actual: 665 },
    cabin: { planned: 850, actual: 800 },
  },
  COK: {
    captain: { planned: 900, actual: 855 },
    firstOfficer: { planned: 750, actual: 710 },
    seniorCabin: { planned: 550, actual: 520 },
    cabin: { planned: 700, actual: 665 },
  },
  BLR: {
    captain: { planned: 850, actual: 800 },
    firstOfficer: { planned: 700, actual: 665 },
    seniorCabin: { planned: 500, actual: 475 },
    cabin: { planned: 650, actual: 615 },
  },
  HYD: {
    captain: { planned: 750, actual: 710 },
    firstOfficer: { planned: 600, actual: 570 },
    seniorCabin: { planned: 450, actual: 425 },
    cabin: { planned: 550, actual: 520 },
  },
};

const PlannedVsActualChart = () => {
  const [view, setView] = useState('fleet');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBarData, setSelectedBarData] = useState(null);

  const isFleet = view === 'fleet';

  // Prepare chart data dynamically
  const getChartData = () => {
    const categories = [];
    const planned = [];
    const actual = [];

    if (isFleet) {
      // Fleet view: B737 - Captain, B737 - First Officer, ...
      Object.entries(baseDataByFleet).forEach(([fleet, ranks]) => {
        Object.entries(ranks).forEach(([rankKey, values]) => {
          const rankLabel = rankKey
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, (str) => str.toUpperCase());
          categories.push(`${fleet} - ${rankLabel}`);
          planned.push(values.planned);
          actual.push(values.actual);
        });
      });
    } else {
      // Base view: DEL - Captain, DEL - First Officer, ...
      Object.entries(baseDataByBase).forEach(([base, ranks]) => {
        Object.entries(ranks).forEach(([rankKey, values]) => {
          const rankLabel = rankKey
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, (str) => str.toUpperCase());
          categories.push(`${base} - ${rankLabel}`);
          planned.push(values.planned);
          actual.push(values.actual);
        });
      });
    }

    return { categories, planned, actual };
  };

  const { categories, planned, actual } = getChartData();

  const chartOptions = {
    chart: {
      type: 'bar',
      height: 440,
      toolbar: { show: false },
      zoom: { enabled: false },
      background: 'transparent',
      fontFamily: 'Montserrat, sans-serif',
      events: {
        dataPointSelection: (event, chartContext, config) => {
          const idx = config.dataPointIndex;
          const name = categories[idx];
          const plannedVal = planned[idx];
          const actualVal = actual[idx];

          if (!name) return;

          const gap = actualVal - plannedVal;
          const gapPercent = plannedVal !== 0 ? ((gap / plannedVal) * 100).toFixed(1) : '0.0';

          const drillData = {
            title: name,
            subtitle: "Block hours comparison for selected category",
            currentValue: gapPercent,
            unit: "% variance",
            breakdowns: [
              {
                title: "Hours Summary",
                items: [
                  { label: "Planned Hours", value: plannedVal.toLocaleString() },
                  { label: "Actual Hours", value: actualVal.toLocaleString() },
                  {
                    label: "Variance",
                    value: `${gap >= 0 ? '+' : ''}${gap} hrs`,
                    trend: gap >= 0 ? 'up' : 'down',
                  },
                ],
              },
            ],
            contributors: {
              title: "Contributing Flights",
              items: [
                { rank: 1, name: "IX-611 DEL-BOM", value: "-45 hrs", subLabel: "Multiple delays" },
                { rank: 2, name: "IX-234 BOM-COK", value: "-32 hrs", subLabel: "Crew shortage" },
                { rank: 3, name: "IX-789 DEL-MAA", value: "-28 hrs", subLabel: "Weather" },
              ],
            },
          };

          setSelectedBarData(drillData);
          setModalOpen(true);
        },
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '52%',
        borderRadius: 5,
        endingShape: 'rounded',
      },
    },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 2, colors: ['transparent'] },
    xaxis: {
      categories,
      labels: {
        rotate: -45,
        rotateAlways: true,
        hideOverlappingLabels: false,
        trim: false,
        showDuplicates: true,
        style: {
          colors: '#c7d2fe',
          fontSize: '11px',
          fontFamily: 'Montserrat, sans-serif',
        },
      },
      tickPlacement: 'on',
    },
    yaxis: {
      labels: {
        formatter: (val) => (val / 1000).toFixed(1) + 'k',
        style: {
          colors: '#94a3b8',
          fontSize: '12px',
          fontFamily: 'Montserrat, sans-serif',
        },
      },
      min: 0,
      tickAmount: 5,
    },
    tooltip: {
      y: { formatter: (val) => val.toLocaleString() + ' hrs' },
      theme: 'dark',
      style: { fontFamily: 'Montserrat, sans-serif' },
    },
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'center',
      floating: false,
      offsetY: -10,
      fontSize: '13px',
      fontFamily: 'Montserrat, sans-serif',
      labels: { colors: '#e2e8f0' },
      markers: { width: 10, height: 10, radius: 2 },
    },
    colors: ['#94a3b8', '#f97316'], // Planned → gray, Actual → orange
    grid: {
      borderColor: '#334155',
      strokeDashArray: 5,
      yaxis: { lines: { show: true } },
      xaxis: { lines: { show: false } },
    },
  };

  const series = [
    { name: 'Planned Hours', data: planned },
    { name: 'Actual Hours', data: actual },
  ];

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          bgcolor: '#0f172a',
          borderRadius: '12px',
          overflow: 'hidden',
          fontFamily: 'Montserrat, sans-serif',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: { xs: 2.5, md: 2 },
            borderBottom: '1px solid #1e293b',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 2.5,
          }}
        >
          <Box>
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{
                color: '#ffffff',
                fontFamily: 'Montserrat, sans-serif',
                letterSpacing: '-0.3px',
              }}
            >
              Planned vs Actual Flying
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: '#94a3b8',
                mt: 0.5,
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 500,
              }}
            >
              Block hours comparison by rank across fleets
            </Typography>
          </Box>

          <ButtonGroup
            disableElevation
            sx={{
              bgcolor: '#1e293b',
              borderRadius: '8px',
              overflow: 'hidden',
              border: '1px solid #334155',
              height: '38px',
              '& .MuiButton-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.9rem',
                px: { xs: 2.8, sm: 3.5 },
                minWidth: '90px',
                border: 'none !important',
                color: '#cbd5e1',
                borderRadius: 0,
                fontFamily: 'Montserrat, sans-serif',
                '&:hover': { bgcolor: '#334155' },
                '&.Mui-selected': {
                  bgcolor: '#f97316 !important',
                  color: '#ffffff !important',
                  '&:hover': { bgcolor: '#ea580c !important' },
                },
              },
            }}
          >
            <Button
              disableRipple
              onClick={() => setView('fleet')}
              sx={{
                bgcolor: isFleet ? '#f97316' : 'transparent',
                color: isFleet ? '#ffffff' : '#cbd5e1',
              }}
            >
              By Fleet
            </Button>
            <Button
              disableRipple
              onClick={() => setView('base')}
              sx={{
                bgcolor: !isFleet ? '#f97316' : 'transparent',
                color: !isFleet ? '#ffffff' : '#cbd5e1',
              }}
            >
              By Base
            </Button>
          </ButtonGroup>
        </Box>

        {/* Chart Area */}
        <Box sx={{ height: { xs: 420, md: 480, lg: 520 }, px: 2, pt: 1, pb: 5 }}>
          <Chart options={chartOptions} series={series} type="bar" height="100%" />
        </Box>
      </Paper>

      {/* Drill-down Modal */}
      <DrillDownModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        data={selectedBarData}
        icon={<Target size={24} />}
      />
    </>
  );
};

export default PlannedVsActualChart;