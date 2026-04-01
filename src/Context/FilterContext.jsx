// import { createContext, useContext, useState, useMemo, useEffect } from "react";
// import { useSelector } from "react-redux";
// import { Calendar, Users, Plane, MapPin, Award } from "lucide-react";
// import { Box, Skeleton } from "@mui/material";

// const FilterContext = createContext();

// // ── Exported filter bar skeleton — use this wherever the filter bar renders ──
// export const FilterBarSkeleton = () => (
//   <Box
//     sx={{
//       display: "flex",
//       gap: 2,
//       flexWrap: "wrap",
//       p: 2,
//       borderRadius: 3,
//       bgcolor: "#f5f7fa",
//       border: "1px solid #e2e8f0",
//       position: "relative",
//       overflow: "hidden",
//     }}
//   >
//     {/* Shimmer sweep */}
//     <Box
//       sx={{
//         position: "absolute",
//         inset: 0,
//         background:
//           "linear-gradient(90deg, transparent 0%, rgba(249,115,22,0.08) 50%, transparent 100%)",
//         animation: "shimmer 1.8s infinite",
//         "@keyframes shimmer": {
//           "0%": { transform: "translateX(-100%)" },
//           "100%": { transform: "translateX(100%)" },
//         },
//         pointerEvents: "none",
//         zIndex: 1,
//       }}
//     />
//     {/* 5 filter pill skeletons matching the 5 filter groups */}
//     {[160, 130, 120, 140, 120].map((w, i) => (
//       <Skeleton
//         key={i}
//         variant="rounded"
//         width={w}
//         height={38}
//         sx={{ bgcolor: "#e2e8f0", borderRadius: 2, flexShrink: 0 }}
//       />
//     ))}
//     {/* Clear filters button skeleton */}
//     <Skeleton
//       variant="rounded"
//       width={100}
//       height={38}
//       sx={{ bgcolor: "#d1d5db", borderRadius: 2, ml: "auto" }}
//     />
//   </Box>
// );

// // ── Helper: find the best default monthYear from available options ──
// const getDefaultMonthYear = (options) => {
//   if (!options || options.length === 0) return "";

//   const now = new Date();
//   const currentMonthYear = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

//   // 1. Try current month
//   if (options.find((o) => o.value === currentMonthYear)) {
//     return currentMonthYear;
//   }

//   // 2. Try previous month
//   const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
//   const prevMonthYear = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`;
//   if (options.find((o) => o.value === prevMonthYear)) {
//     return prevMonthYear;
//   }

//   // 3. Fallback: latest available month (options are typically newest-first from API)
//   return options[0].value;
// };

// export const FilterProvider = ({ children }) => {
//   const { data: filterOptionsData, status } = useSelector(
//     (state) => state.filterOption,
//   );

//   const isLoading = status === "loading";

//   // ── Parse pipe-separated API string into options array ──
//   const parseOptions = (apiString) => {
//     if (!apiString || !apiString.trim()) return [];
//     return apiString
//       .split("|")
//       .map((item) => item.trim())
//       .filter(Boolean)
//       .map((item) => ({ value: item, label: item }));
//   };

//   // ── Build FILTER_GROUPS only when API data is available ──
//   const FILTER_GROUPS = useMemo(() => {
//     if (!filterOptionsData || !filterOptionsData[0]) return [];

//     const apiData = filterOptionsData[0];

//     // Month-Year options with human-readable labels
//     const monthYearOptions = parseOptions(apiData.DistinctMonthYear).map((opt) => {
//       const [year, month] = opt.value.split("-");
//       const date = new Date(parseInt(year), parseInt(month) - 1, 1);
//       return {
//         value: opt.value,
//         label: date.toLocaleString("default", { month: "short", year: "numeric" }),
//       };
//     });

//     // Dynamic options with "All" prepended for non-month filters
//     const crewTypeOptions = [
//       { value: "all", label: "All Crew" },
//       ...parseOptions(apiData.DistinctCrewType),
//     ];
//     const fleetOptions = [
//       { value: "all", label: "All Fleets" },
//       ...parseOptions(apiData.DistinctFleeType),
//     ];
//     const baseOptions = [
//       { value: "all", label: "All Bases" },
//       ...parseOptions(apiData.DistinctBase),
//     ];
//     const rankOptions = [
//       { value: "all", label: "All Ranks" },
//       ...parseOptions(apiData.DistinctRanks),
//     ];

//     return [
//       {
//         key: "monthYear",
//         label: "Month & Year",
//         icon: Calendar,
//         options: monthYearOptions,
//       },
//       {
//         key: "crewType",
//         label: "Crew Type",
//         icon: Users,
//         options: crewTypeOptions,
//       },
//       {
//         key: "fleet",
//         label: "Fleet",
//         icon: Plane,
//         options: fleetOptions,
//       },
//       {
//         key: "base",
//         label: "Base",
//         icon: MapPin,
//         options: baseOptions,
//       },
//       {
//         key: "rank",
//         label: "Rank",
//         icon: Award,
//         options: rankOptions,
//       },
//     ];
//   }, [filterOptionsData]);

//   // ── Default filters computed after FILTER_GROUPS is ready ──
//   const defaultFilters = useMemo(() => {
//     const monthYearGroup = FILTER_GROUPS.find((g) => g.key === "monthYear");
//     const defaultMonth = getDefaultMonthYear(monthYearGroup?.options ?? []);

//     return {
//       monthYear: defaultMonth,
//       crewType: "all",
//       fleet: "all",
//       base: "all",
//       rank: "all",
//     };
//   }, [FILTER_GROUPS]);

//   const [filters, setFilters] = useState({
//     monthYear: "",
//     crewType: "all",
//     fleet: "all",
//     base: "all",
//     rank: "all",
//   });

//   // ── Sync filters.monthYear once API data loads and default is resolved ──
//   useMemo(() => {
//     if (defaultFilters.monthYear && filters.monthYear === "") {
//       setFilters((prev) => ({ ...prev, monthYear: defaultFilters.monthYear }));
//     }
//   }, [defaultFilters.monthYear]);

//   const activeFiltersCount = Object.entries(filters).filter(
//     ([key, value]) => value && value !== "all" && value !== "" && key !== "monthYear",
//   ).length;

//   const handleFilterChange = (key, value) => {
//     setFilters((prev) => ({ ...prev, [key]: value }));
//   };

//   const clearAllFilters = () => setFilters(defaultFilters);
//   const clearSingleFilter = (key) =>
//     handleFilterChange(key, key === "monthYear" ? defaultFilters.monthYear : "all");

//   const value = {
//     filters,
//     handleFilterChange,
//     clearAllFilters,
//     clearSingleFilter,
//     activeFiltersCount,
//     FILTER_GROUPS,
//     filterOptionsLoading: isLoading,
//   };

//   return (
//     <FilterContext.Provider value={value}>{children}</FilterContext.Provider>
//   );
// };

// export const useFilters = () => {
//   const context = useContext(FilterContext);
//   if (!context) throw new Error("useFilters must be used within a FilterProvider");
//   return context;
// };



import { createContext, useContext, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { Calendar, Users, Plane, MapPin, Award } from "lucide-react";
import { Box, Skeleton } from "@mui/material";

const FilterContext = createContext();

// ── Exported filter bar skeleton — use this wherever the filter bar renders ──
export const FilterBarSkeleton = () => (
  <Box
    sx={{
      display: "flex",
      gap: 2,
      flexWrap: "wrap",
      p: 2,
      borderRadius: 3,
      bgcolor: "#f5f7fa",
      border: "1px solid #e2e8f0",
      position: "relative",
      overflow: "hidden",
    }}
  >
    {/* Shimmer sweep */}
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(90deg, transparent 0%, rgba(249,115,22,0.08) 50%, transparent 100%)",
        animation: "shimmer 1.8s infinite",
        "@keyframes shimmer": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        pointerEvents: "none",
        zIndex: 1,
      }}
    />
    {[160, 130, 120, 140, 120].map((w, i) => (
      <Skeleton
        key={i}
        variant="rounded"
        width={w}
        height={38}
        sx={{ bgcolor: "#e2e8f0", borderRadius: 2, flexShrink: 0 }}
      />
    ))}
    <Skeleton
      variant="rounded"
      width={100}
      height={38}
      sx={{ bgcolor: "#d1d5db", borderRadius: 2, ml: "auto" }}
    />
  </Box>
);

// ── Helper: find the best default monthYear from available options ──
const getDefaultMonthYear = (options) => {
  if (!options || options.length === 0) return "";

  const now = new Date();
  const currentMonthYear = `${now.getFullYear()}-${String(
    now.getMonth() + 1,
  ).padStart(2, "0")}`;

  if (options.find((o) => o.value === currentMonthYear)) {
    return currentMonthYear;
  }

  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthYear = `${prev.getFullYear()}-${String(
    prev.getMonth() + 1,
  ).padStart(2, "0")}`;
  if (options.find((o) => o.value === prevMonthYear)) {
    return prevMonthYear;
  }

  return options[0].value;
};

export const FilterProvider = ({ children }) => {
  const { data: filterOptionsData, status } = useSelector(
    (state) => state.filterOption,
  );

  const isLoading = status === "loading";

  const parseOptions = (apiString) => {
    if (!apiString || !apiString.trim()) return [];
    return apiString
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => ({ value: item, label: item }));
  };

  const FILTER_GROUPS = useMemo(() => {
    if (!filterOptionsData || !filterOptionsData[0]) return [];

    const apiData = filterOptionsData[0];

    const monthYearOptions = parseOptions(apiData.DistinctMonthYear)
      .map((opt) => {
        const [year, month] = opt.value.split("-");
        const date = new Date(parseInt(year), parseInt(month) - 1, 1);
        return {
          value: opt.value,
          label: date.toLocaleString("default", {
            month: "short",
            year: "numeric",
          }),
          timestamp: date.getTime(),
        };
      })
      .sort((a, b) => b.timestamp - a.timestamp)
      .map(({ ...rest }) => rest);

    const crewTypeOptions = parseOptions(apiData.DistinctCrewType);
    const crewStatusOptions = parseOptions(apiData.DistinctCrewStatus);
    const fleetOptions = parseOptions(apiData.DistinctFleeType);
    const baseOptions = parseOptions(apiData.DistinctBase);
    const rankOptions = parseOptions(apiData.DistinctRanks);

    return [
      {
        key: "monthYear",
        label: "Month & Year",
        icon: Calendar,
        options: monthYearOptions,
      },
      {
        key: "crewType",
        label: "Crew Type",
        icon: Users,
        options: crewTypeOptions,
      },
      {
        key: "crewStatus",
        label: "Crew Status",
        icon: Users,
        options: crewStatusOptions,
      },
      { key: "fleet", label: "Fleet", icon: Plane, options: fleetOptions },
      { key: "base", label: "Base", icon: MapPin, options: baseOptions },
      { key: "rank", label: "Rank", icon: Award, options: rankOptions },
    ];
  }, [filterOptionsData]);

  const defaultFilters = useMemo(() => {
    const monthYearGroup = FILTER_GROUPS.find((g) => g.key === "monthYear");
    const defaultMonth = getDefaultMonthYear(monthYearGroup?.options ?? []);

    return {
      monthYear: defaultMonth,
      crewType: [],
      crewStatus: [],
      fleet: [],
      base: [],
      rank: [],
    };
  }, [FILTER_GROUPS]);

  // Initialize filters directly from defaultFilters
  const [filters, setFilters] = useState(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);

  // ── Sync filters.monthYear once API data loads and default is resolved ──
  // We use a render-phase state update to avoid cascading renders (react-hooks/set-state-in-effect)
  const [prevDefaultMonth, setPrevDefaultMonth] = useState(defaultFilters.monthYear);
  if (defaultFilters.monthYear !== prevDefaultMonth) {
    setPrevDefaultMonth(defaultFilters.monthYear);
    if (filters.monthYear === "") {
      setFilters((prev) => ({ ...prev, monthYear: defaultFilters.monthYear }));
      setAppliedFilters((prev) => ({ ...prev, monthYear: defaultFilters.monthYear }));
    }
  }

  const activeFiltersCount = Object.entries(appliedFilters).filter(
    ([key, value]) =>
      key !== "monthYear" && (Array.isArray(value) ? value.length > 0 : value && value !== "all" && value !== "")
  ).length;

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    setAppliedFilters(filters);
  };

  const isDirty = JSON.stringify(filters) !== JSON.stringify(appliedFilters);

  const clearAllFilters = () => {
    setFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
  };

  const clearSingleFilter = (key) => {
    const defaultVal = key === "monthYear" ? defaultFilters.monthYear : [];
    setFilters((prev) => ({ ...prev, [key]: defaultVal }));
    setAppliedFilters((prev) => ({ ...prev, [key]: defaultVal }));
  };

  const value = {
    filters,
    appliedFilters,
    applyFilters,
    isDirty,
    handleFilterChange,
    clearAllFilters,
    clearSingleFilter,
    activeFiltersCount,
    FILTER_GROUPS,
    filterOptionsLoading: isLoading,
  };

  return (
    <FilterContext.Provider value={value}>{children}</FilterContext.Provider>
  );
};

export const useFilters = () => {
  const context = useContext(FilterContext);
  if (!context)
    throw new Error("useFilters must be used within a FilterProvider");
  return context;
};
