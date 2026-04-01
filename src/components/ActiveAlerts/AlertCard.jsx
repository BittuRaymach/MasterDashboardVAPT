import {
  Box,
  Typography,
  Checkbox,
  Chip,
  TextField,
  Autocomplete,
  IconButton,
} from "@mui/material";
import { Download as DownloadIcon } from "@mui/icons-material";
import CountUp from "react-countup";

const AlertCard = ({
  title,
  totalAlert,
  crewCount,
  flightCount,
  alertCategory,
  bg,
  border,
  selectedCategories,
  handleSelectChange,
  handleSelectAll,
  onDownload,
  isSelected,
}) => {
  const options = ["__all__", ...Array.from(alertCategory)];

  return (
    <Box
      sx={{
        border: `2px solid ${border}`,
        borderRadius: 2,
        bgcolor: isSelected ? bg : "#fff",
        boxShadow: 3,
        display: "flex",
        flexDirection: "column",
        // height: 140,
        // width: 355,
        position: "relative",
        overflow: "hidden",
        transition: "all 0.3s ease",
        // "&:hover": {
        //   transform: "translateY(-2px)",
        //   boxShadow: 6,
        // },
      }}
    >
      <Box
        sx={{
          position: "absolute",
          left: 0,
          top: 0,
          height: "100%",
          width: 6,
          bgcolor: isSelected ? border : "transparent",
          borderTopLeftRadius: 8,
          borderBottomLeftRadius: 8,
          zIndex: 1,
        }}
      />
      <Box
        sx={{
          position: "absolute",
          right: 0,
          top: 0,
          height: "100%",
          width: 6,
          bgcolor: isSelected ? border : "transparent",
          borderTopRightRadius: 8,
          borderBottomRightRadius: 8,
          zIndex: 1,
        }}
      />
      <Box
        sx={{
          position: "relative",
          zIndex: 2,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          flex: 1,
        }}
      >
        <Box
          bgcolor={bg}
          px={1}
          py={0.5}
          display="flex"
          flexDirection="row"
          justifyContent="space-between"
          alignItems="center"
          borderRadius="9px"
        >
          <Box display="flex" flexDirection="column" alignItems="flex-start">
            <Typography
              fontSize={14}
              color="textSecondary"
              sx={{
                color: "#002633",
                fontFamily: "Montserrat",
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)",
              }}
            >
              Total Alert
            </Typography>
            <Typography
              fontWeight="bold"
              fontSize={17}
              sx={{
                color: "#002633",
                fontFamily: "Montserrat",
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)",
              }}
            >
              <CountUp end={totalAlert} duration={3} />
            </Typography>
          </Box>
          <Box display="flex" flexDirection="column" alignItems="flex-end">
            <Typography
              fontSize={14}
              color="textSecondary"
              sx={{
                color: "#002633",
                fontFamily: "Montserrat",
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)",
              }}
            >
              Crew / Flight
            </Typography>
            <Typography
              fontWeight="bold"
              fontSize={17}
              sx={{
                color: "#002633",
                fontFamily: "Montserrat",
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)",
              }}
            >
              <CountUp end={crewCount} duration={3} /> /{" "}
              <CountUp end={flightCount} duration={3} />
            </Typography>
          </Box>
        </Box>
        <Box
          flex={1}
          px={2}
          display="flex"
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography
            fontWeight="bold"
            fontSize={15}
            textTransform="uppercase"
            sx={{
              color: "#002633",
              fontFamily: "Montserrat",
              textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)",
            }}
          >
            {title}
          </Typography>
          <IconButton aria-label="download" size="small" onClick={onDownload}>
            <DownloadIcon />
          </IconButton>
        </Box>
        <Autocomplete
          multiple
          size="small"
          limitTags={1}
          disableCloseOnSelect
          disableListWrap
          options={options}
          value={
            selectedCategories.length === alertCategory.size
              ? ["__all__"]
              : selectedCategories
          }
          onChange={(event, newValue) => {
            if (newValue.includes("__all__")) {
              handleSelectAll(alertCategory, title);
            } else {
              handleSelectChange(newValue, title);
            }
          }}
          getOptionLabel={(option) => (option === "__all__" ? "All" : option)}
          renderOption={(props, option) => (
            <li {...props}>
              <Checkbox
                style={{ marginRight: 8 }}
                checked={
                  option === "__all__"
                    ? selectedCategories.length === alertCategory.size
                    : selectedCategories.includes(option)
                }
              />
              {option === "__all__" ? "All" : option}
            </li>
          )}
          renderTags={(value, getTagProps) => {
            const filtered = value.filter((v) => v !== "__all__");
            if (filtered.length === 0) return null;
            const first = filtered[0];
            const extraCount = filtered.length - 1;
            return [
              <Chip
                key={first}
                variant="outlined"
                label={extraCount > 0 ? `${first} +${extraCount}` : first}
                {...getTagProps({ index: 0 })}
                sx={{ height: 24, fontSize: 12 }}
              />,
            ];
          }}
          fullWidth
          sx={{
            "& .MuiInputBase-root": {
              paddingTop: "2px",
              paddingBottom: "2px",
              borderRadius: "8px",
              background: "#fff",
              boxShadow: "none",
              fontFamily: "Montserrat",
            },
            "& .MuiOutlinedInput-notchedOutline": {
              borderRadius: "8px",
            },
            p: 0.5,
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Alert Category"
              placeholder="Select"
              size="small"
              fullWidth
              variant="outlined"
              sx={{
                background: "#fff",
                borderRadius: "8px",
                fontFamily: "Montserrat",
                m: 0,
              }}
            />
          )}
        />
      </Box>
    </Box>
  );
};
export default AlertCard;