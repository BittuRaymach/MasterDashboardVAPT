// ProductivityCostView.jsx
import {
  Box,
  Typography,
  Divider,
} from '@mui/material';

import ProductivityKPIStrip from './ProductivityKPIStrip';
import PlannedVsActualChart from './PlannedVsActualChart';
import ProductivityWaterfall from './ProductivityWaterfall';
import CostHeatmap from './CostHeatmap';
import CrewUtilizationDistribution from './CrewUtilizationDistribution';
import StrategicInsightPanel from './StrategicInsightPanel';

const ProductivityCostView = () => {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#05070b',}}>
        <ProductivityKPIStrip />

        <Divider sx={{ my: 1.5, borderColor: "#374151" }} />

        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Box sx={{ width: 6, height: 28, bgcolor: '#ff9800', borderRadius: '4px' }} />
            <Typography variant="h5" component="h1" fontWeight={600}>
              Planned vs Actual Productivity
            </Typography>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 4 }}>
            <PlannedVsActualChart />
            <ProductivityWaterfall />
          </Box>
        </Box>

        <Divider sx={{ my: 1.5, borderColor: "#374151" }} />

        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Box sx={{ width: 6, height: 28, bgcolor: '#ff9800', borderRadius: '4px' }} />
            <Typography variant="h5" component="h1" fontWeight={600}>
              Cost & Efficiency Analysis
            </Typography>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 4 }}>
            <CostHeatmap />
            <CrewUtilizationDistribution />
          </Box>
        </Box>

        <Divider sx={{ my: 1.5, borderColor: "#374151" }} />

        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Box sx={{ width: 6, height: 28, bgcolor: '#ff9800', borderRadius: '4px' }} />
            <Typography variant="h5" component="h1" fontWeight={600}>
              Strategic Insights
            </Typography>
          </Box>

          <StrategicInsightPanel />
        </Box>

        <Divider sx={{ my: 1.5, borderColor: "#374151" }} />
    </Box>
  );
};

export default ProductivityCostView;