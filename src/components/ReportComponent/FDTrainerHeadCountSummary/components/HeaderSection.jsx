import {
  Box,
  IconButton,
  Tooltip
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
      <FilterHeader title="Flight Deck Trainer Headcount Summary Filters" />
      <Box sx={{ display: "flex", gap: 1 }}>
        <Tooltip title="Reset all filters">
          <IconButton onClick={handleResetFilters} color="error">
            <ClearAllIcon />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default HeaderSection; 