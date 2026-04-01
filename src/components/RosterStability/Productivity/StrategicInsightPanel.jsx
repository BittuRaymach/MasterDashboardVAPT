// StrategicInsightPanel.jsx
import { Box, Typography, Paper, Chip } from '@mui/material';
import {
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const StrategicInsightPanel = () => {
  const insights = [
    {
      type: 'negative',
      title: 'B737-800 Fleet Driving Cost Overruns',
      description: 'DEL and HYD bases show consistent overutilization, contributing to 18% of total cost variance.',
      metric: '+₹42L above plan',
      icon: <AlertTriangle size={20} />,
      chipColor: '#ef4444', // red
    },
    {
      type: 'negative',
      title: 'BOM Base Consistent Under-utilization',
      description: 'Mumbai base has 15% lower utilization than planned across all fleets for 3 consecutive months.',
      metric: '234 crew-hrs unutilized',
      icon: <AlertTriangle size={20} />,
      chipColor: '#ef4444', // red
    },
    {
      type: 'positive',
      title: 'Productivity Improved vs Previous Period',
      description: 'Overall flying hours increased by 2.1% compared to last month, despite higher sick rates.',
      metric: '+1,240 block hours',
      icon: <CheckCircle2 size={20} />,
      chipColor: '#22c55e', // green
    },
    {
      type: 'attention',
      title: 'Standby Deployment Needs Attention',
      description: '32% of standby crew were not deployed this period. Consider optimizing reserve scheduling.',
      metric: '68% utilization',
      icon: <AlertCircle size={20} />,
      chipColor: '#f59e0b', // yellow/orange
    },
  ];

  const getBorderColor = (type) => {
    if (type === 'positive') return '#22c55e';
    if (type === 'negative') return '#ef4444';
    if (type === 'attention') return '#f59e0b';
    return '#64748b';
  };

  const getIconColor = (type) => {
    if (type === 'positive') return '#22c55e';
    if (type === 'negative') return '#ef4444';
    if (type === 'attention') return '#f59e0b';
    return '#94a3b8';
  };

  const getChipBg = (type) => {
    if (type === 'positive') return '#14532d';
    if (type === 'negative') return '#7f1d1d';
    if (type === 'attention') return '#78350f';
    return '#1e293b';
  };

  return (
    <Paper
      elevation={0}
      sx={{
        bgcolor: '#0f172a',
        borderRadius: '16px',
        overflow: 'hidden',
        fontFamily: 'Montserrat, sans-serif',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: { xs: 3, md: 1 },
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          bgcolor: '#1e293b',
          borderBottom: '1px solid #334155',
        }}
      >
        <Lightbulb size={24} color="#f97316" />
        <Box>
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{
              color: '#f8fafc',
              letterSpacing: '-0.3px',
            }}
          >
            Strategic Insights
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: '#94a3b8',
              mt: 0.25,
              fontWeight: 500,
            }}
          >
            AI powered insights from this period
          </Typography>
        </Box>
      </Box>

      {/* Insights List */}
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {insights.map((insight, index) => (
          <Box
            key={index}
            sx={{
              bgcolor: '#1e293b',
              borderRadius: '12px',
              overflow: 'hidden',
              borderLeft: `5px solid ${getBorderColor(insight.type)}`,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: '#253549',
              },
            }}
          >
            <Box
              sx={{
                p: 1.5,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 2.5,
              }}
            >
              <Box sx={{ color: getIconColor(insight.type), pt: 0.5 }}>
                {insight.icon}
              </Box>

              <Box sx={{ flex: 1 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 2,
                    mb: 1.5,
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    fontWeight={700}
                    sx={{ color: '#f1f5f9', fontSize: '1.05rem' }}
                  >
                    {insight.title}
                  </Typography>

                  <Chip
                    label={insight.metric}
                    size="small"
                    sx={{
                      bgcolor: getChipBg(insight.type),
                      color: '#ffffff',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      height: 26,
                      px: 1.5,
                      borderRadius: '999px',
                    }}
                  />
                </Box>

                <Typography
                  variant="body2"
                  sx={{
                    color: '#cbd5e1',
                    lineHeight: 1.6,
                    fontWeight: 500,
                  }}
                >
                  {insight.description}
                </Typography>
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Paper>
  );
};

export default StrategicInsightPanel;