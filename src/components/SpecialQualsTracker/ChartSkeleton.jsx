import { Box, Skeleton } from "@mui/material";

const ChartSkeleton = () => (
  <Box sx={{ height: 320, width: "100%", fontFamily: "Montserrat, sans-serif" }}>
    <Skeleton variant="rectangular" height="100%" width="100%" animation="wave" />
  </Box>
);

export default ChartSkeleton;