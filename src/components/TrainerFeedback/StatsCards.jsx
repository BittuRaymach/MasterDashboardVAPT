// src/components/StatsCards.jsx
import { Card, CardContent, Grid, Typography, Box } from '@mui/material';
import { Fade } from '@mui/material';

const StatsCards = ({ statsData }) => {
  return (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      {statsData.map((stat, index) => (
        <Grid size={{ xs:12, sm:6, md:3 }} key={index}>
          <Fade in timeout={1000 + index * 200}>
            <Card
              sx={{
                height: "100%",
                background: "#f5f5f5f5",
                color: "#000",
                borderRadius: 4,
                overflow: "hidden",
                position: "relative",
                textShadow: "0 1px 3px rgba(0, 0, 0, 0.4)",
                transition: "all 0.3s ease",
              }}
            >
              <CardContent sx={{ p: 3, position: "relative", zIndex: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 2,
                      background: stat.gradient,
                      color: "white",
                      mr: 2,
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Typography variant="h4" sx={{ fontWeight: "bold" }}>
                    {stat.value}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ mb: 2, opacity: 0.9 }}>
                  {stat.title}
                </Typography>
                <Box
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    background: "white",
                    overflow: "hidden",
                  }}
                >
                  <Box
                    sx={{
                      height: "100%",
                      width: `${stat.progress}%`,
                      background: stat.gradient,
                      borderRadius: 3,
                      transition: "width 1s ease-in-out",
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Fade>
        </Grid>
      ))}
    </Grid>
  );
};

export default StatsCards;