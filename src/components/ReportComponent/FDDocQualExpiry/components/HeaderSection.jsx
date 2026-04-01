import {
  Box,
  IconButton,
  Tooltip
} from "@mui/material";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import FilterHeader from "../../FilterHeader";

const HeaderSection = ({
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
      <FilterHeader title="Flight Deck Doc/Qual Expiry Filters" />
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