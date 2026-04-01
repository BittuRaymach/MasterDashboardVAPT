import { Box, Typography } from '@mui/material';

const FilterHeader = ({ title = "Choose Filters" }) => {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography
        variant="h6"
        sx={{
          bgcolor: "#f85a3e",
          color: "white",
          p: 1,
          mb: 2,
          fontFamily: "Montserrat",
          borderRadius: 1
        }}
      >
        {title}
      </Typography>
    </Box>
  );
};

export default FilterHeader; 