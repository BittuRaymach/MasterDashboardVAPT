import {
  Box,
  IconButton,
  Tooltip
} from "@mui/material";
import SaveAltIcon from "@mui/icons-material/SaveAlt";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import FilterHeader from "../../FilterHeader";

const HeaderSection = ({
  headerImage,
  hasValidFilters,
  handleSaveFilter,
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
      <FilterHeader title="DH Report Filters" />
      <Box sx={{ display: "flex", gap: 1 }}>
        <Tooltip title="Save current filters">
          <IconButton
            onClick={handleSaveFilter}
            color="primary"
            disabled={!hasValidFilters()}
          >
            <SaveAltIcon />
          </IconButton>
        </Tooltip>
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