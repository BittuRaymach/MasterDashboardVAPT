import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  keyframes,
  Container,
} from '@mui/material';
import {
  Schedule,
  TrendingUp,
  EventBusy,
  BarChart,
  Timeline,
  LocationOn,
  Settings,
  Flight,
  Speed,
  Assessment,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart as RechartsBarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import Navbar from '../components/Navbar';

const SimUtilization = () => {
  const [animatedMetrics, setAnimatedMetrics] = useState({
    plannedHours: 0,
    actualHours: 0,
    utilization: 0,
    noShow: 0,
  });

  // Animation for metric counters
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedMetrics({
        plannedHours: 1300,
        actualHours: 1196,
        utilization: 92.2,
        noShow: 1300,
      });
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // Pulse animation keyframes
  const pulseAnimation = keyframes`
    0% { transform: scale(1); }
    50% { transform: scale(1.05); }
    100% { transform: scale(1); }
  `;
  const fadeInUp = keyframes`
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  `;
  const slideInRight = keyframes`
    from {
      opacity: 0;
      transform: translateX(50px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  `;

  // Sample data for charts
  const dailyData = [
    { day: '01', planned: 20, actual: 18 },
    { day: '02', planned: 22, actual: 19 },
    { day: '03', planned: 18, actual: 16 },
    { day: '04', planned: 24, actual: 22 },
    { day: '05', planned: 20, actual: 18 },
    { day: '06', planned: 26, actual: 24 },
    { day: '07', planned: 19, actual: 17 },
    { day: '08', planned: 23, actual: 21 },
    { day: '09', planned: 21, actual: 19 },
    { day: '10', planned: 25, actual: 23 },
    { day: '11', planned: 18, actual: 16 },
    { day: '31', planned: 24, actual: 22 },
  ];

  const utilizationData = [
    { month: '01', simBlocked: 98, aixAllocated: 88, bookedOther: 45 },
    { month: '02', simBlocked: 102, aixAllocated: 78, bookedOther: 52 },
    { month: '03', simBlocked: 95, aixAllocated: 92, bookedOther: 48 },
    { month: '04', simBlocked: 88, aixAllocated: 85, bookedOther: 55 },
    { month: '05', simBlocked: 92, aixAllocated: 68, bookedOther: 42 },
    { month: '06', simBlocked: 85, aixAllocated: 75, bookedOther: 38 },
    { month: '07', simBlocked: 78, aixAllocated: 82, bookedOther: 45 },
    { month: '08', simBlocked: 89, aixAllocated: 79, bookedOther: 52 },
    { month: '09', simBlocked: 94, aixAllocated: 87, bookedOther: 48 },
    { month: '10', simBlocked: 102, aixAllocated: 95, bookedOther: 58 },
    { month: '11', simBlocked: 67, aixAllocated: 45, bookedOther: 32 },
    { month: '12', simBlocked: 85, aixAllocated: 72, bookedOther: 48 },
  ];

  const fleetDistribution = [
    { name: 'A737-800', value: 45, color: 'rgba(255, 99, 132, 0.8)' },
    { name: 'A737 MAX', value: 30, color: 'rgba(255, 159, 64, 0.8)' },
    { name: 'A320', value: 25, color: 'rgba(255, 205, 86, 0.8)' },
  ];

  const simulatorStations = [
    {
      simId: '117768',
      location: '117768_320_CSTPL_BLR',
      type: 'A737',
      station: 'BLR',
      maxDaily: 10,
      allocated: 9,
      allottedAix: 6.5,
      lastMaintenance: '2025-07-01',
      classroom: 'A320SIM3',
      status: 'Active',
    },
    {
      simId: '119003',
      location: '119003_320_CSTPL_GGN',
      type: 'A737',
      station: 'DEL',
      maxDaily: 12,
      allocated: 11,
      allottedAix: 6.5,
      lastMaintenance: '2025-07-01',
      classroom: 'A320SIM3',
      status: 'Active',
    },
    {
      simId: '2170',
      location: '2170_NG_PIRFZ_SHJ',
      type: 'A737',
      station: 'BLR',
      maxDaily: 17,
      allocated: 15,
      allottedAix: 6.5,
      lastMaintenance: '2025-07-01',
      classroom: 'SHUNGSIM',
      status: 'Maintenance',
    },
    {
      simId: 'SIM129714',
      location: '129714_MAX_CSTPL_BLR',
      type: 'A737',
      station: 'BLR',
      maxDaily: 13,
      allocated: 10,
      allottedAix: 6.5,
      lastMaintenance: '2025-07-01',
      classroom: 'CAEBLIMAX2',
      status: 'Active',
    },
  ];

  // Heatmap data for capacity utilization
  const heatmapData = [
    [20, 30, 25, 35, 40, 55, 60, 45, 35, 25, 30, 20],
    [25, 35, 30, 40, 45, 60, 65, 50, 40, 30, 35, 25],
    [30, 40, 35, 45, 50, 65, 70, 55, 45, 35, 40, 30],
    [35, 45, 40, 50, 55, 70, 75, 60, 50, 40, 45, 35],
    [40, 50, 45, 55, 60, 75, 80, 65, 55, 45, 50, 40],
    [45, 55, 50, 60, 65, 80, 85, 70, 60, 50, 55, 45],
    [50, 60, 55, 65, 70, 85, 90, 75, 65, 55, 60, 50],
  ];

  const getHeatmapColor = (value) => {
    if (value >= 80) return 'rgba(220, 38, 38, 0.9)';
    if (value >= 60) return 'rgba(220, 87, 18, 0.9)';
    if (value >= 40) return 'rgba(234, 179, 8, 0.9)';
    if (value >= 20) return 'rgba(163, 230, 53, 0.9)';
    return 'rgba(30, 58, 138, 0.9)';
  };

  const AnimatedMetricCard = ({ title, value, icon: Icon, trend, delay = 0, suffix = '' }) => (
    <Card
      sx={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(240,240,255,0.9) 100%)',
        border: '1px solid rgba(200,200,255,0.5)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        borderRadius: '12px',
        position: 'relative',
        overflow: 'hidden',
        animation: `${fadeInUp} 0.8s ease-out ${delay}s both`,
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          transform: 'translateY(-8px) scale(1.02)',
          boxShadow: '0 8px 30px rgba(102, 126, 234, 0.15)',
          '&::before': {
            opacity: 1,
          },
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
          opacity: 0,
          transition: 'opacity 0.3s ease-in-out',
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              animation: `${pulseAnimation} 3s ease-in-out infinite`,
            }}
          >
            <Icon sx={{ color: 'white', fontSize: 28 }} />
          </Box>
          {trend && (
            <TrendingUp
              sx={{
                color: '#667eea',
                fontSize: 20,
                animation: `${slideInRight} 1s ease-out ${delay + 0.5}s both`,
              }}
            />
          )}
        </Box>
        <Typography
          variant="h3"
          component="div"
          sx={{
            color: '#2d3748',
            fontWeight: 700,
            mb: 1,
            background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {title.includes('Rate') ? `${value}%` : value}
          {suffix}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: '#718096',
            fontWeight: 500,
          }}
        >
          {title}
        </Typography>
      </CardContent>
    </Card>
  );

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid #667eea',
            borderRadius: '8px',
            padding: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          }}
        >
          <Typography variant="body2" fontWeight="bold" color="#2d3748">
            {label}
          </Typography>
          {payload.map((entry, index) => (
            <Typography
              key={index}
              variant="body2"
              color="#4a5568"
              sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}
            >
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  backgroundColor: entry.color,
                  borderRadius: '50%',
                  mr: 1,
                }}
              />
              {entry.name}: {entry.value} hours
            </Typography>
          ))}
        </Box>
      );
    }
    return null;
  };

  // Custom pie chart tooltip
  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid #667eea',
            borderRadius: '8px',
            padding: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          }}
        >
          <Typography variant="body2" fontWeight="bold" color="#2d3748">
            {payload[0].name}
          </Typography>
          <Typography variant="body2" color="#4a5568">
            {payload[0].value}%
          </Typography>
        </Box>
      );
    }
    return null;
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100%',
        backgroundColor: '#f8fafc',
      }}
    >
      <Navbar name="SIM Utilization" />
      <Container
        maxWidth="xxl"
        sx={{
          flexGrow: 1,
          py: 2,
        }}
      >
        {/* Animated Header */}
        <Box mb={4} sx={{ animation: `${fadeInUp} 1s ease-out` }}>
          {/* Animated Filters */}
          <Card
            sx={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(240,240,255,0.9) 100%)',
              border: '1px solid rgba(200,200,255,0.5)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              borderRadius: '12px',
              p: 3,
              animation: `${slideInRight} 1s ease-out 0.3s both`,
            }}
          >
            <Grid container spacing={3} alignItems="center">
              <Grid size={{ xs: 12, md: 2.5 }}>
                <FormControl fullWidth variant="outlined">
                  <InputLabel sx={{ color: '#718096' }}>Fleet Type</InputLabel>
                  <Select
                    defaultValue=""
                    label="Fleet Type"
                    sx={{
                      color: '#2d3748',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(200,200,255,0.5)',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#667eea',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#667eea',
                        borderWidth: '2px',
                      },
                    }}
                  >
                    <MenuItem value="A737">A737-800</MenuItem>
                    <MenuItem value="A737MAX">A737 MAX</MenuItem>
                    <MenuItem value="A320">A320</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 2.5 }}>
                <FormControl fullWidth variant="outlined">
                  <InputLabel sx={{ color: '#718096' }}>SIM ID / Location</InputLabel>
                  <Select
                    defaultValue=""
                    label="SIM ID / Location"
                    sx={{
                      color: '#2d3748',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(200,200,255,0.5)',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#667eea',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#667eea',
                        borderWidth: '2px',
                      },
                    }}
                  >
                    <MenuItem value="BLR">BLR - Bangalore</MenuItem>
                    <MenuItem value="DEL">DEL - Delhi</MenuItem>
                    <MenuItem value="SHJ">SHJ - Sharjah</MenuItem>
                    <MenuItem value="CCU">CCU - Kolkata</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 2.5 }}>
                <FormControl fullWidth variant="outlined">
                  <InputLabel sx={{ color: '#718096' }}>Date From</InputLabel>
                  <Select
                    defaultValue=""
                    label="Date From"
                    sx={{
                      color: '#2d3748',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(200,200,255,0.5)',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#667eea',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#667eea',
                        borderWidth: '2px',
                      },
                    }}
                  >
                    <MenuItem value="2025-01-01">2025-01-01</MenuItem>
                    <MenuItem value="2025-02-01">2025-02-01</MenuItem>
                    <MenuItem value="2025-03-01">2025-03-01</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 2.5 }}>
                <FormControl fullWidth variant="outlined">
                  <InputLabel sx={{ color: '#718096' }}>Date To</InputLabel>
                  <Select
                    defaultValue=""
                    label="Date To"
                    sx={{
                      color: '#2d3748',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(200,200,255,0.5)',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#667eea',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#667eea',
                        borderWidth: '2px',
                      },
                    }}
                  >
                    <MenuItem value="2025-12-31">2025-12-31</MenuItem>
                    <MenuItem value="2025-11-30">2025-11-30</MenuItem>
                    <MenuItem value="2025-10-31">2025-10-31</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 2 }}>
                <Button
                  variant="contained"
                  fullWidth
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    fontWeight: 600,
                    py: 1.5,
                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
                    border: 'none',
                    transition: 'all 0.3s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                    },
                  }}
                >
                  Apply Filters
                </Button>
              </Grid>
            </Grid>
          </Card>
        </Box>
        {/* Animated Metrics Cards */}
        <Grid container spacing={3} mb={4}>
          <Grid size={{ xs: 12, md: 3 }}>
            <AnimatedMetricCard
              title="Total SIM Hours (Planned)"
              value={animatedMetrics.plannedHours}
              icon={Schedule}
              trend={true}
              delay={0.2}
              suffix=" hrs"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <AnimatedMetricCard
              title="Total SIM Hours (Actual)"
              value={animatedMetrics.actualHours}
              icon={Assessment}
              trend={true}
              delay={0.4}
              suffix=" hrs"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <AnimatedMetricCard
              title="Overall Utilization Rate"
              value={animatedMetrics.utilization}
              icon={Speed}
              trend={true}
              delay={0.6}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <AnimatedMetricCard
              title="No Show Rate"
              value={animatedMetrics.noShow}
              icon={EventBusy}
              trend={false}
              delay={0.8}
              suffix=" hrs"
            />
          </Grid>
        </Grid>
        {/* Charts Section */}
        <Grid container spacing={3} mb={4}>
          {/* Daily Planned vs Actual with Animation */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card
              sx={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(240,240,255,0.9) 100%)',
                border: '1px solid rgba(200,200,255,0.5)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                borderRadius: '12px',
                p: 3,
                height: '450px',
                animation: `${fadeInUp} 1s ease-out 1s both`,
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  boxShadow: '0 8px 30px rgba(102, 126, 234, 0.15)',
                },
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: '#2d3748',
                  mb: 3,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <Timeline sx={{ color: '#667eea' }} />
                Daily Planned vs Actual SIM Hours
              </Typography>
              <Box sx={{ height: '85%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(200, 200, 255, 0.1)" />
                    <XAxis dataKey="day" stroke="#718096" tick={{ fontSize: 11 }} />
                    <YAxis
                      stroke="#718096"
                      tick={{ fontSize: 11 }}
                      tickFormatter={(value) => `${value} hrs`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="planned"
                      stroke="rgba(102, 126, 234, 1)"
                      strokeWidth={3}
                      dot={{ stroke: 'rgba(102, 126, 234, 1)', strokeWidth: 2, r: 4, fill: '#fff' }}
                      activeDot={{ r: 6, stroke: 'rgba(102, 126, 234, 1)', strokeWidth: 2 }}
                      name="Planned Hours"
                      animationDuration={1500}
                      animationEasing="ease-in-out"
                    />
                    <Line
                      type="monotone"
                      dataKey="actual"
                      stroke="rgba(118, 75, 162, 1)"
                      strokeWidth={3}
                      dot={{ stroke: 'rgba(118, 75, 162, 1)', strokeWidth: 2, r: 4, fill: '#fff' }}
                      activeDot={{ r: 6, stroke: 'rgba(118, 75, 162, 1)', strokeWidth: 2 }}
                      name="Actual Hours"
                      animationDuration={1500}
                      animationEasing="ease-in-out"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </Card>
          </Grid>
          {/* Fleet Distribution Pie Chart */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card
              sx={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(240,240,255,0.9) 100%)',
                border: '1px solid rgba(200,200,255,0.5)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                borderRadius: '12px',
                p: 3,
                height: '450px',
                animation: `${slideInRight} 1s ease-out 1.2s both`,
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  boxShadow: '0 8px 30px rgba(102, 126, 234, 0.15)',
                },
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: '#2d3748',
                  mb: 3,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <Flight sx={{ color: '#667eea' }} />
                Fleet Distribution
              </Typography>
              <Box sx={{ height: '85%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={fleetDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      animationDuration={1500}
                      animationEasing="ease-in-out"
                    >
                      {fleetDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Legend
                      layout="vertical"
                      verticalAlign="middle"
                      align="right"
                      formatter={(value) => (
                        <span style={{ color: '#2d3748', fontSize: 12 }}>{value}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </Card>
          </Grid>
          {/* Simulator Utilization Bar Chart */}
          <Grid size={{ xs: 12 }}>
            <Card
              sx={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(240,240,255,0.9) 100%)',
                border: '1px solid rgba(200,200,255,0.5)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                borderRadius: '12px',
                p: 3,
                height: '450px',
                animation: `${fadeInUp} 1s ease-out 1.4s both`,
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  boxShadow: '0 8px 30px rgba(102, 126, 234, 0.15)',
                },
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: '#2d3748',
                  mb: 3,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <BarChart sx={{ color: '#667eea' }} />
                Monthly Simulator Utilization Analysis
              </Typography>
              <Box sx={{ height: '85%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart
                    data={utilizationData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(200, 200, 255, 0.1)" />
                    <XAxis dataKey="month" stroke="#718096" tick={{ fontSize: 11 }} />
                    <YAxis
                      stroke="#718096"
                      tick={{ fontSize: 11 }}
                      tickFormatter={(value) => `${value} hrs`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar
                      dataKey="simBlocked"
                      name="SIM Blocked Hours"
                      fill="rgba(102, 126, 234, 0.8)"
                      animationDuration={1500}
                      animationEasing="ease-in-out"
                    />
                    <Bar
                      dataKey="aixAllocated"
                      name="AIX Allocated Hours"
                      fill="rgba(118, 75, 162, 0.8)"
                      animationDuration={1500}
                      animationEasing="ease-in-out"
                    />
                    <Bar
                      dataKey="bookedOther"
                      name="Booked by Other Airlines"
                      fill="rgba(67, 233, 123, 0.8)"
                      animationDuration={1500}
                      animationEasing="ease-in-out"
                    />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </Box>
            </Card>
          </Grid>
          {/* Capacity Heatmap */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card
              sx={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(240,240,255,0.9) 100%)',
                border: '1px solid rgba(200,200,255,0.5)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                borderRadius: '12px',
                p: 3,
                height: '400px',
                animation: `${fadeInUp} 1s ease-out 1.6s both`,
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  boxShadow: '0 8px 30px rgba(102, 126, 234, 0.15)',
                },
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: '#2d3748',
                  mb: 3,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <LocationOn sx={{ color: '#667eea' }} />
                Hourly Capacity Utilization Heatmap
              </Typography>
              <Box sx={{ height: '300px', overflow: 'auto' }}>
                <Grid container spacing={0.5}>
                  {heatmapData.map((row, rowIndex) => (
                    <Grid size={{ xs: 12 }} key={rowIndex}>
                      <Grid container spacing={0.5}>
                        {row.map((value, colIndex) => (
                          <Grid key={colIndex}>
                            <Box
                              sx={{
                                width: 40,
                                height: 40,
                                backgroundColor: getHeatmapColor(value),
                                border: '1px solid rgba(200,200,255,0.3)',
                                borderRadius: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '12px',
                                color: value >= 60 ? 'white' : '#2d3748',
                                fontWeight: 600,
                                transition: 'all 0.3s ease-in-out',
                                cursor: 'pointer',
                                '&:hover': {
                                  transform: 'scale(1.1)',
                                  zIndex: 10,
                                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                                },
                                animation: `${fadeInUp} 0.5s ease-out ${
                                  (rowIndex + colIndex) * 0.05
                                }s both`,
                              }}
                            >
                              {value}%
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Card>
          </Grid>
          {/* Simulator Stations Table */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card
              sx={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(240,240,255,0.9) 100%)',
                border: '1px solid rgba(200,200,255,0.5)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                borderRadius: '12px',
                p: 3,
                height: '400px',
                animation: `${slideInRight} 1s ease-out 1.8s both`,
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  boxShadow: '0 8px 30px rgba(102, 126, 234, 0.15)',
                },
              }}
            >
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography
                  variant="h6"
                  sx={{
                    color: '#2d3748',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Settings sx={{ color: '#667eea' }} />
                  Active Simulators
                </Typography>
                <Chip
                  label="Real-time Status"
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    fontWeight: 600,
                    animation: `${pulseAnimation} 2s ease-in-out infinite`,
                  }}
                />
              </Box>
              <TableContainer
                component={Paper}
                sx={{
                  backgroundColor: 'transparent',
                  boxShadow: 'none',
                  maxHeight: '300px',
                  '&::-webkit-scrollbar': {
                    width: '6px',
                  },
                  '&::-webkit-scrollbar-track': {
                    background: 'rgba(200,200,255,0.2)',
                    borderRadius: '3px',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    background: '#667eea',
                    borderRadius: '3px',
                  },
                }}
              >
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell
                        sx={{
                          backgroundColor: 'rgba(200,200,255,0.2)',
                          color: '#2d3748',
                          fontWeight: 600,
                          fontSize: '12px',
                        }}
                      >
                        SIM ID
                      </TableCell>
                      <TableCell
                        sx={{
                          backgroundColor: 'rgba(200,200,255,0.2)',
                          color: '#2d3748',
                          fontWeight: 600,
                          fontSize: '12px',
                        }}
                      >
                        Station
                      </TableCell>
                      <TableCell
                        sx={{
                          backgroundColor: 'rgba(200,200,255,0.2)',
                          color: '#2d3748',
                          fontWeight: 600,
                          fontSize: '12px',
                        }}
                      >
                        Status
                      </TableCell>
                      <TableCell
                        sx={{
                          backgroundColor: 'rgba(200,200,255,0.2)',
                          color: '#2d3748',
                          fontWeight: 600,
                          fontSize: '12px',
                        }}
                      >
                        Utilization
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {simulatorStations.map((row, index) => (
                      <TableRow
                        key={index}
                        sx={{
                          '&:hover': {
                            backgroundColor: 'rgba(200,200,255,0.1)',
                            transform: 'scale(1.02)',
                          },
                          transition: 'all 0.2s ease-in-out',
                          cursor: 'pointer',
                        }}
                      >
                        <TableCell
                          sx={{
                            color: '#2d3748',
                            fontSize: '11px',
                            fontWeight: 500,
                          }}
                        >
                          {row.simId}
                        </TableCell>
                        <TableCell
                          sx={{
                            color: '#2d3748',
                            fontSize: '11px',
                          }}
                        >
                          {row.station}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={row.status}
                            size="small"
                            sx={{
                              backgroundColor:
                                row.status === 'Active'
                                  ? 'rgba(102, 126, 234, 0.8)'
                                  : 'rgba(220, 38, 38, 0.8)',
                              color: 'white',
                              fontSize: '10px',
                              fontWeight: 600,
                            }}
                          />
                        </TableCell>
                        <TableCell
                          sx={{
                            color: '#667eea',
                            fontSize: '11px',
                            fontWeight: 600,
                          }}
                        >
                          {Math.round((row.allocated / row.maxDaily) * 100)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default SimUtilization;
