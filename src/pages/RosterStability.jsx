import { useEffect, useState } from "react";
import { Container, Box, Fade, Slide, Grid, Divider } from "@mui/material";
import Header from "../components/RosterStability/Overview/Header";
import CollapsibleFilters from "../components/RosterStability/CollapsibleFilters";
import KPISummaryCards from "../components/RosterStability/Overview/KPISummaryCards";
import StabilityTrendChart from "../components/RosterStability/Overview/StabilityTrendChart";
import DisruptionAnalysisSection from "../components/RosterStability/Overview/DisruptionAnalysisSection";
// import VolatilityInsights from "../components/RosterStability/Overview/VolatilityInsights";
import CrewExperienceView from "../components/RosterStability/Crew/CrewExperienceView";
import Sidebar from "../components/SideBar/Sidebar";
// import PeriodComparison from "../components/RosterStability/Overview/PeriodComparison";
import BaseCrewDeepDive from "../components/RosterStability/Overview/BaseCrewDeepDive";
// import ProductivityCostView from "../components/RosterStability/Productivity/ProductivityCostView";
import { FilterProvider, useFilters } from "../Context/FilterContext";
import { fetchStabilityKPI } from "../app/features/RosterStability/getStabilityKPISlice";
import { useDispatch } from "react-redux";
import { fetchBottomCrews } from "../app/features/RosterStability/getBottomCrewsSlice";
import { fetchBottomBases } from "../app/features/RosterStability/getBottomBasesSlice";
import { fetchFilterOptions } from "../app/features/RosterStability/getFilterOptionSlice";
import { fetchStabilityTrend } from "../app/features/RosterStability/getStabilityTrendSlice";
import { fetchCrewWiseStability } from "../app/features/RosterStability/getCrewWiseStabilitySlice";
import { useAuth } from "../Context/AuthUtils";

const RosterStabilityContent = () => {
  const [tab, setTab] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const { appliedFilters } = useFilters();
  const dispatch = useDispatch();

  const { loadDate } = useAuth();

  // Extract FD Dashboard last updated date
  const RosterStabilityDashboardLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "RosterStabilityDashboard")
        ?.lastupdated
    : undefined;

  // Fetch filter options only once on mount
  useEffect(() => {
    const controller = new AbortController();
    const promise = dispatch(fetchFilterOptions({ signal: controller.signal }));
    return () => {
      controller.abort();
      if (promise.abort) promise.abort();
    };
  }, [dispatch]);

  // Fetch data when appliedFilters change
  useEffect(() => {
    const controller = new AbortController();

    const apiFilters = {
      MonthYear: appliedFilters.monthYear || undefined,
      ...(appliedFilters.crewType?.length > 0 && {
        CrewType: appliedFilters.crewType.join(","),
      }),
      ...(appliedFilters.crewStatus?.length > 0 && {
        CrewStatus: appliedFilters.crewStatus.join(","),
      }),
      ...(appliedFilters.fleet?.length > 0 && {
        FleetType: appliedFilters.fleet.join(","),
      }),
      ...(appliedFilters.base?.length > 0 && {
        Base: appliedFilters.base.join(","),
      }),
      ...(appliedFilters.rank?.length > 0 && {
        Rank: appliedFilters.rank.join(","),
      }),
    };

    // Remove undefined values
    const cleanFilters = Object.fromEntries(
      Object.entries(apiFilters).filter(([, v]) => v !== undefined),
    );

    const promises = [
      dispatch(
        fetchStabilityTrend({ ...cleanFilters, signal: controller.signal }),
      ),
      dispatch(
        fetchBottomCrews({ ...cleanFilters, signal: controller.signal }),
      ),
      dispatch(
        fetchBottomBases({ ...cleanFilters, signal: controller.signal }),
      ),
      dispatch(
        fetchStabilityKPI({ ...cleanFilters, signal: controller.signal }),
      ),
      dispatch(
        fetchCrewWiseStability({ ...cleanFilters, signal: controller.signal }),
      ),
    ];

    return () => {
      controller.abort();
      promises.forEach((p) => {
        if (p.abort) p.abort();
      });
    };
  }, [
    dispatch,
    appliedFilters.monthYear,
    appliedFilters.crewType,
    appliedFilters.crewStatus,
    appliedFilters.fleet,
    appliedFilters.base,
    appliedFilters.rank,
  ]);

  return (
    <>
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

      <Box
        sx={{
          bgcolor: "#05070b",
          minHeight: "100vh",
          color: "#e5e7eb",
          pb: 6,
        }}
      >
        <Header
          tab={tab}
          onChange={setTab}
          toggleSidebar={toggleSidebar}
          RosterStabilityDashboardLastUpdate={
            RosterStabilityDashboardLastUpdate
          }
        />

        {/* Page Container */}
        <Container maxWidth="xxl" sx={{ px: { xs: 2, md: 4 } }}>
          <Divider sx={{ my: 0.5, borderColor: "#374151" }} />
          {/* Filters */}
          <CollapsibleFilters
            open={filtersOpen}
            toggle={() => setFiltersOpen(!filtersOpen)}
          />

          <Divider sx={{ my: 1.5, borderColor: "#374151" }} />

          {/* TAB: Overview */}
          {tab === 0 && (
            <Fade in timeout={600}>
              <Box>
                {/* Summary Card */}
                <KPISummaryCards />

                <Divider sx={{ my: 1.5, borderColor: "#374151" }} />

                {/* Trend & Comparison */}
                <Slide direction="up" in timeout={800}>
                  <Box sx={{ mt: 2 }}>
                    <Grid container spacing={{ xs: 2, md: 3 }}>
                      <Grid size={{ xs: 12, md: 8 }}>
                        <StabilityTrendChart />
                      </Grid>
                      <Grid size={{ xs: 12, md: 4 }}>
                        {/* <PeriodComparison /> */}
                        <DisruptionAnalysisSection />
                      </Grid>
                    </Grid>
                  </Box>
                </Slide>

                {/* <Divider sx={{ my: 1.5, borderColor: "#374151" }} /> */}

                {/* Disruption Analysis & Change Volatility Insights */}
                {/* <Fade in timeout={1000}>
                  <Box>
                    <DisruptionAnalysisSection />
                  </Box>
                </Fade> */}

                {/* <Divider sx={{ my: 1.5, borderColor: "#374151" }} />

                <Slide direction="up" in timeout={1200}>
                  <Box>
                    <VolatilityInsights />
                  </Box>
                </Slide> */}

                <Divider sx={{ my: 1.5, borderColor: "#374151" }} />

                <Slide direction="up" in timeout={1200}>
                  <Box>
                    <BaseCrewDeepDive />
                  </Box>
                </Slide>

                <Divider sx={{ my: 1.5, borderColor: "#374151" }} />
              </Box>
            </Fade>
          )}

          {/* TAB: Base/Crew Deep Dive */}
          {tab === 1 && (
            <Fade in timeout={600}>
              <Box>
                <CrewExperienceView />
              </Box>
            </Fade>
          )}

          {/* TAB: Productivity */}
          {/* {tab === 2 && (
            <Fade in timeout={800}>
              <Box>
                <ProductivityCostView />
              </Box>
            </Fade>
          )} */}
        </Container>
      </Box>
    </>
  );
};

const RosterStability = () => (
  <FilterProvider>
    <RosterStabilityContent />
  </FilterProvider>
);

export default RosterStability;
