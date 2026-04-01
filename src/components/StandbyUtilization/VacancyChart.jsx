import { Box, Typography, Card, CardContent } from '@mui/material';
import { BarChart3 } from 'lucide-react';
import ReactApexChart from 'react-apexcharts';

// ********** VacancyChart Component **********
const VacancyChart = ({ chartOptions, chartSeries, vacantComplement }) => (
  <Card sx={{ height: '100%', boxShadow: 4, borderRadius: 3 }}>
    <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <BarChart3 size={24} style={{ marginRight: 12, color: '#6366f1' }} />
        <Typography variant="h6" fontWeight="bold" color="#1f2937" fontFamily="Montserrat">
          Vacant Complements
        </Typography>
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          minHeight: 400,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        {vacantComplement > 0 ? (
          <Box sx={{ width: '100%', height: '100%' }}>
            <ReactApexChart
              options={chartOptions}
              series={chartSeries}
              type="bar"
              height="100%"
              width="100%"
            />
          </Box>
        ) : (
          <Typography
            variant="body1"
            color="#64748b"
            fontFamily="Montserrat"
            fontWeight="600"
            textAlign="center"
            sx={{ p: 2 }}
          >
            No vacancy data available
          </Typography>
        )}
      </Box>
    </CardContent>
  </Card>
);

export default VacancyChart;
