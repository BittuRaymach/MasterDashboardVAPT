import {
  Box,
  Tooltip,
  Button,
  Typography
} from "@mui/material";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import FilterHeader from "../../FilterHeader";

const HeaderSection = ({
  headerImage,
  handleResetFilters
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        mb: 2
      }}
    >
      {headerImage && (
        <img
          src={headerImage}
          alt="Header"
          style={{
            height: "50px",
            marginRight: "20px",
            objectFit: "contain"
          }}
        />
      )}
      <FilterHeader title="Suspicious DH Report Filters" />
      <Box sx={{ display: "flex", gap: 1 }}>
        <Tooltip title="Reset all filters">
          <Button
            onClick={handleResetFilters}
            color="error"
            startIcon={<ClearAllIcon />}
            sx={{
              fontFamily: 'Montserrat',
              textTransform: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5
            }}
          >
            <Typography variant="body2" sx={{ fontFamily: 'Montserrat' }}>
              Clear All
            </Typography>
          </Button>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default HeaderSection;