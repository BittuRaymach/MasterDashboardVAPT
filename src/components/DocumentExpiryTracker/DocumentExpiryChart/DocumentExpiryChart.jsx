import { Grid, Typography } from "@mui/material";
import LineReleasedFlightDeckChart from "./LineReleasedFlightDeckChart";
import LineReleasedCabinCrewChart from "./LineReleasedCabinCrewChart";
import UnderTrainingFlightDeckChart from "./UnderTrainingFlightDeckChart";
import UnderTrainingCabinCrewChart from "./UnderTrainingCabinCrewChart";

const DocumentExpiryChart = ({ filteredData, statsToggle, status }) => {
  return (
    <Grid
      container
      spacing={3}
      justifyContent="center"
      alignItems="stretch"
      sx={{ padding: 2 }}
    >
      {/* 1. Line Released Flight Deck */}
      <Grid size={{ xs:12, sx:6, md:3 }}>
        <>
          <>
            <Typography
              variant="h6"
              gutterBottom
              textAlign="center"
              fontFamily="montserrat"
            >
              Line Released Flight Deck
            </Typography>
            <LineReleasedFlightDeckChart
              filteredData={filteredData}
              statsToggle={statsToggle}
              status={status}
            />
          </>
        </>
      </Grid>

      {/* 2. Line Released Cabin Crew */}
      <Grid size={{ xs:12, sx:6, md:3 }}>
        <>
          <>
            <Typography
              variant="h6"
              gutterBottom
              textAlign="center"
              fontFamily="montserrat"
            >
              Line Released Cabin Crew
            </Typography>
            <LineReleasedCabinCrewChart
              filteredData={filteredData}
              statsToggle={statsToggle}
              status={status}
            />
          </>
        </>
      </Grid>

      {/* 3. Under Training Flight Deck */}
      <Grid size={{ xs:12, sx:6, md:3 }}>
        <>
          <>
            <Typography
              variant="h6"
              gutterBottom
              textAlign="center"
              fontFamily="montserrat"
            >
              Under Training Flight Deck
            </Typography>
            <UnderTrainingFlightDeckChart
              filteredData={filteredData}
              statsToggle={statsToggle}
              status={status}
            />
          </>
        </>
      </Grid>

      {/* 4. Under Training Cabin Crew */}
      <Grid size={{ xs:12, sx:6, md:3 }}>
        <>
          <>
            <Typography
              variant="h6"
              gutterBottom
              textAlign="center"
              fontFamily="montserrat"
            >
              Under Training Cabin Crew
            </Typography>
            <UnderTrainingCabinCrewChart
              filteredData={filteredData}
              statsToggle={statsToggle}
              status={status}
            />
          </>
        </>
      </Grid>
    </Grid>
  );
};

export default DocumentExpiryChart;
