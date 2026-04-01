import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
} from "@mui/material";
import {
  Plane,
  Users,
  UserPlus2,
  Scale,
} from "lucide-react";

const StatsCards = ({ 
  viewMode, 
  utilizationToday, 
  utilizationTillDate, 
  standbyCountToday, 
  standbyCountTillDate,
  uniqueFlightCount, 
  totalVacancies, 
  availabilityCount 
}) => (
  <Grid container spacing={3} sx={{ mb: 3 }}>
    {viewMode === "utilization" ? (
      <>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Card
            sx={{
              background:
                "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
              color: "white",
              boxShadow: 4,
              borderRadius: 3,
              transition: "transform 0.3s ease",
              height: 120,
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ mt: -1, px: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Typography
                    variant="body2"
                    sx={{ opacity: 0.9, mb: 1 }}
                  >
                    Utilization
                  </Typography>
                  <Typography variant="h3" fontWeight="bold">
                    {utilizationToday}% / {utilizationTillDate}%
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    Planned Vs Actual Utilization Percentage: Today / Till Date
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Scale size={28} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Card
            sx={{
              background:
                "linear-gradient(135deg, #059669 0%, #10b981 100%)",
              color: "white",
              boxShadow: 4,
              borderRadius: 3,
              transition: "transform 0.3s ease",
              height: 120,
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ mt: -1, px: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Typography
                    variant="body2"
                    sx={{ opacity: 0.9, mb: 1 }}
                  >
                    Standby Count
                  </Typography>
                  <Typography variant="h3" fontWeight="bold">
                    {standbyCountToday} / {standbyCountTillDate}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    Crew on Standby: Today / Till Date
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Users size={28} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </>
    ) : (
      <>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card
            sx={{
              background:
                "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
              color: "white",
              boxShadow: 4,
              borderRadius: 3,
              transition: "transform 0.3s ease",
              height: 120,
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ mt: -1, px: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.9,
                      mb: 1,
                      textShadow: "1px 1px 2px rgba(0,0,0,0.4)",
                    }}
                  >
                    Flights with Vacancy
                  </Typography>
                  <Typography
                    variant="h3"
                    fontWeight="bold"
                    sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.4)" }}
                  >
                    {uniqueFlightCount}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Plane size={28} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card
            sx={{
              background:
                "linear-gradient(135deg, #f97316 0%, #ec4899 100%)",
              color: "white",
              boxShadow: 4,
              borderRadius: 3,
              transition: "transform 0.3s ease",
              height: 120,
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ mt: -1, px: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.9,
                      mb: 1,
                      textShadow: "1px 1px 2px rgba(0,0,0,0.4)",
                    }}
                  >
                    Total Vacant Complements
                  </Typography>
                  <Typography
                    variant="h3"
                    fontWeight="bold"
                    sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.4)" }}
                  >
                    {totalVacancies}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Users size={28} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card
            sx={{
              background:
                "linear-gradient(135deg, #059669 0%, #10b981 100%)",
              color: "white",
              boxShadow: 4,
              borderRadius: 3,
              transition: "transform 0.3s ease",
              height: 120,
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ mt: -1, px: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.9,
                      mb: 1,
                      textShadow: "1px 1px 2px rgba(0,0,0,0.4)",
                    }}
                  >
                    Available Crew
                  </Typography>
                  <Typography
                    variant="h3"
                    fontWeight="bold"
                    sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.4)" }}
                  >
                    {availabilityCount}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <UserPlus2 size={28} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </>
    )}
  </Grid>
);

export default StatsCards;