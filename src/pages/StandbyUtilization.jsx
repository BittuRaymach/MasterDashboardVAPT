import {
  Box,
  Container,
  Grid,
  Alert,
  Snackbar,
  Grow,
  Fade,
  Typography,
} from "@mui/material";
import { useState, useMemo, useEffect, useCallback } from "react";
import Navbar from "../components/Navbar";
import { useDispatch, useSelector } from "react-redux";
import { fetchGetStandbyUtilization } from "../app/features/Standby/getStandbyUtilizationSlice";
import { fetchGetStandByConversion } from "../app/features/Standby/getStandByConversionSlice";
import { fetchGetStandByDistribution } from "../app/features/Standby/getStandByDistributionSlice";
import { fetchGetStandByTrend } from "../app/features/Standby/getStandByTrendSlice";
import { fetchGetStandByCrew } from "../app/features/Standby/getStandByCrewSlice";
import { fetchGetVacantComplement } from "../app/features/Standby/getVacantComplementSlice";
import FilterCard from "../components/StandbyUtilization/FilterCard";
import StatsCards from "../components/StandbyUtilization/StatsCards";
import AnalyticsCharts from "../components/StandbyUtilization/AnalyticsCharts";
import FlightTable from "../components/StandbyUtilization/FlightTable";
import VacancyChart from "../components/StandbyUtilization/VacancyChart";
import StandbyCrew from "../components/StandbyUtilization/StandbyCrew";
import FlightPopup from "../components/StandbyUtilization/FlightPopup";
import VacancyPopup from "../components/StandbyUtilization/VacancyPopup";
import StandbyLoader from "../components/Loader/StandbyLoader";
import { useAuth } from "../Context/AuthUtils";

const StandbyUtilization = () => {
  const getCurrentMonthYear = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
  };

  const dispatch = useDispatch();
  const [filters, setFilters] = useState({
    flightNumber: [],
    station: [],
    base: "",
    rank: "",
    fleet: [],
    standbyType: "",
    dutyStation: [],
    crewRank: [],
    crewFleet: [],
    crewStatus: ["Line Crew"],
    vacancyType: [],
    monthYear: [getCurrentMonthYear()],
    date: [],
  });
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const [viewMode, setViewMode] = useState("availability");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [vacancyPopupOpen, setVacancyPopupOpen] = useState(false);
  const [selectedRank, setSelectedRank] = useState(null);
  const [selectedStandbyType, setSelectedStandbyType] = useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showEmptyDataAlert, setShowEmptyDataAlert] = useState(false);
  const [showRefreshAlert, setShowRefreshAlert] = useState(false);

  // API data
  const { data: standbyUtilizationChar1Data } = useSelector(
    (state) => state.standbyUtilization
  );
  const { data: standbyDistributionChar2Data } = useSelector(
    (state) => state.standByDistribution
  );
  const { data: standbyConversionChar3Data } = useSelector(
    (state) => state.standbyConversion
  );
  const { data: standByTrendChar4Data } = useSelector(
    (state) => state.standByTrend
  );
  const { data: vacantComplement } = useSelector(
    (state) => state.vacantComplement
  );
  const { data: standByCrewData } = useSelector((state) => state.standByCrew);

        const { loadDate } = useAuth();
      
        // Extract FD Dashboard last updated date
        const STANDBYLastUpdate = Array.isArray(loadDate)
          ? loadDate.find((item) => item.Dashboard === "STANDBYDashboard")?.lastupdated
          : undefined;

  // Check if vacantComplement is empty and show alert
  useEffect(() => {
    if (!isInitialLoading && !isRefreshing && vacantComplement && vacantComplement.length === 0) {
      setShowEmptyDataAlert(true);
      const timer = setTimeout(() => {
        setShowEmptyDataAlert(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isInitialLoading, isRefreshing, vacantComplement]);

  // Initial API calls and periodic refresh every 5 minutes
  useEffect(() => {
    // Initial load
    const fetchInitialData = async () => {
      setIsInitialLoading(true);
      await Promise.all([
        dispatch(fetchGetStandbyUtilization()),
        dispatch(fetchGetStandByDistribution()),
        dispatch(fetchGetStandByConversion()),
        dispatch(fetchGetStandByTrend()),
        dispatch(fetchGetVacantComplement()), 
        dispatch(fetchGetStandByCrew()),
      ]);
      setIsInitialLoading(false);
    };

    fetchInitialData();

    // Periodic refresh for fetchGetVacantComplement and fetchGetStandByCrew
    const interval = setInterval(() => {
      setIsRefreshing(true);
      setShowRefreshAlert(true);
      Promise.all([
        dispatch(fetchGetVacantComplement()),
        dispatch(fetchGetStandByCrew()),
      ]).finally(() => {
        setIsRefreshing(false);
        setTimeout(() => setShowRefreshAlert(false), 5000);
      });
    }, 5 * 60 * 1000); // Every 5 minutes

    return () => clearInterval(interval);
  }, [dispatch]);

  // Normalize date function
  const normalizeDate = (dateStr) => {
    if (dateStr.includes('-') && dateStr.split('-').length === 3) {
      if (dateStr.match(/\d{4}-\d{2}-\d{2}/)) return dateStr;
      if (dateStr.match(/\d{2}-\d{2}-\d{4}/)) {
        const [dd, mm, yyyy] = dateStr.split('-');
        return `${yyyy}-${mm}-${dd}`;
      }
    } else {
      const date = new Date(dateStr);
      return date.toISOString().split("T")[0];
    }
    return '';
  };

  // Format date to DD-MM-YYYY
  const formatDateToDDMMYYYY = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Get today and first day of month in DD-MM-YYYY format
  const today = new Date();
  const todayFormatted = formatDateToDDMMYYYY(today);
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  // Filter change handler
  const handleFilterChange = (field) => (event, newValue) => {
    setFilters((prev) => ({
      ...prev,
      [field]: newValue,
    }));
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilters({
      flightNumber: [],
      station: [],
      base: "",
      rank: "",
      fleet: [],
      standbyType: "",
      dutyStation: [],
      crewRank: [],
      crewFleet: [],
      crewStatus: ["Line Crew"],
      vacancyType: [],
      monthYear: [getCurrentMonthYear()],
      date: [],
    });
  };

  // Other handlers
  const handleRowClick = (flight) => {
    setSelectedFlight({
      ...flight,
      flightKey: flight.flightKey,
    });
    setPopupOpen(true);
  };

  const handleClosePopup = () => {
    setPopupOpen(false);
    setSelectedFlight(null);
  };

  const handleViewModeChange = (event, newMode) => {
    if (newMode !== null) {
      setViewMode(newMode);
    }
  };

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const handleStandbyTypeClick = (type) => {
    setSelectedStandbyType(selectedStandbyType === type ? null : type);
  };

  // Filter options
  const filterOptions = useMemo(
    () => ({
      utilization: {
        dutyStation: [
          ...Array.from(
            new Set(
              standbyUtilizationChar1Data?.map((item) => item.DutyStation) || []
            )
          ).sort(),
        ],
        rank: [
          ...Array.from(
            new Set(standbyUtilizationChar1Data?.map((item) => item.Rank) || [])
          ).sort(),
        ],
        fleet: [
          ...Array.from(
            new Set(
              standbyUtilizationChar1Data?.map((item) => item.Fleet) || []
            )
          ).sort(),
        ],
        crewStatus: [
          ...Array.from(
            new Set(
              standbyUtilizationChar1Data?.map((item) => item.CrewStatus) || []
            )
          ).sort(),
        ],
        monthYear: [
          ...Array.from(
            new Set(
              standbyUtilizationChar1Data?.map((item) => item.MonthYear) || []
            )
          ).sort(),
        ],
      },
      availability: {
        flightNumber: [
          ...Array.from(
            new Set(
              vacantComplement?.map((flight) => flight.FlightNumber) || []
            )
          ).sort(),
        ],
        station: [
          ...Array.from(
            new Set(
              vacantComplement?.flatMap((flight) => [flight.Departure]) || []
            )
          ).sort(),
        ],
        fleet: [
          ...Array.from(
            new Set(vacantComplement?.map((flight) => flight.Fleet) || [])
          ).sort(),
        ],
        vacancyType: ["CC", "CP", "FO", "SCC"],
        date: [
          ...Array.from(
            new Set(
              vacantComplement?.map((flight) => normalizeDate(flight.Date)) || []
            )
          ).sort(),
        ],
      },
    }),
    [standbyUtilizationChar1Data, vacantComplement]
  );

  // Filtered data
  const filteredUtilizationData = useMemo(() => {
    if (
      !standbyUtilizationChar1Data ||
      !Array.isArray(standbyUtilizationChar1Data)
    ) {
      return [];
    }
    return standbyUtilizationChar1Data.filter((item) => {
      return (
        (filters.dutyStation.length === 0 ||
          filters.dutyStation.includes(item.DutyStation)) &&
        (filters.crewRank.length === 0 ||
          filters.crewRank.includes(item.Rank)) &&
        (filters.crewFleet.length === 0 ||
          filters.crewFleet.includes(item.Fleet)) &&
        (filters.crewStatus.length === 0 ||
          filters.crewStatus.includes(item.CrewStatus)) &&
        (filters.monthYear.length === 0 ||
          filters.monthYear.includes(item.MonthYear))
      );
    });
  }, [standbyUtilizationChar1Data, filters]);

  const filteredStandbyTimeDistributionData = useMemo(() => {
    if (
      !standbyDistributionChar2Data ||
      !Array.isArray(standbyDistributionChar2Data)
    ) {
      return [];
    }
    return standbyDistributionChar2Data.filter((item) => {
      return (
        (filters.dutyStation.length === 0 ||
          filters.dutyStation.includes(item.DutyStation)) &&
        (filters.crewRank.length === 0 ||
          filters.crewRank.includes(item.Rank)) &&
        (filters.crewFleet.length === 0 ||
          filters.crewFleet.includes(item.Fleet)) &&
        (filters.crewStatus.length === 0 ||
          filters.crewStatus.includes(item.CrewStatus)) &&
        (filters.monthYear.length === 0 ||
          filters.monthYear.includes(item.MonthYear))
      );
    });
  }, [standbyDistributionChar2Data, filters]);

  const filteredStandbyConversionChar3Data = useMemo(() => {
    if (
      !standbyConversionChar3Data ||
      !Array.isArray(standbyConversionChar3Data)
    ) {
      return [];
    }
    return standbyConversionChar3Data.filter((item) => {
      return (
        (filters.dutyStation.length === 0 ||
          filters.dutyStation.includes(item.DutyStation)) &&
        (filters.crewRank.length === 0 ||
          filters.crewRank.includes(item.Rank)) &&
        (filters.crewFleet.length === 0 ||
          filters.crewFleet.includes(item.Fleet)) &&
        (filters.crewStatus.length === 0 ||
          filters.crewStatus.includes(item.CrewStatus)) &&
        (filters.monthYear.length === 0 ||
          filters.monthYear.includes(item.MonthYear))
      );
    });
  }, [standbyConversionChar3Data, filters]);

  const filteredStandByTrendChar4Data = useMemo(() => {
    if (!standByTrendChar4Data || !Array.isArray(standByTrendChar4Data)) {
      return [];
    }
    return standByTrendChar4Data.filter((item) => {
      return (
        (filters.dutyStation.length === 0 ||
          filters.dutyStation.includes(item.DutyStation)) &&
        (filters.crewRank.length === 0 ||
          filters.crewRank.includes(item.Rank)) &&
        (filters.crewFleet.length === 0 ||
          filters.crewFleet.includes(item.Fleet)) &&
        (filters.crewStatus.length === 0 ||
          filters.crewStatus.includes(item.CrewStatus)) &&
        (filters.monthYear.length === 0 ||
          filters.monthYear.includes(item.MonthYear))
      );
    });
  }, [standByTrendChar4Data, filters]);

  // Utilization calculations
  const utilizationStats = useMemo(() => {
    // Today's utilization
    const todayData = filteredUtilizationData.filter(item => item.Date === todayFormatted);
    const sumUtilizedToday = todayData.reduce((sum, item) => sum + parseInt(item.UtilizedSBY || 0), 0);
    const sumTotalToday = todayData.reduce((sum, item) => sum + parseInt(item.TotalSBY || 0), 0);
    const utilizationToday = sumTotalToday > 0 ? Math.round((sumUtilizedToday / sumTotalToday) * 100) : 0;

    // Till date utilization
    const tillDateData = filteredUtilizationData.filter(item => {
      const [day, month, year] = item.Date.split('-');
      const itemDate = new Date(`${year}-${month}-${day}`);
      return itemDate >= firstDayOfMonth && itemDate <= today;
    });
    const sumUtilizedTillDate = tillDateData.reduce((sum, item) => sum + parseInt(item.UtilizedSBY || 0), 0);
    const sumTotalTillDate = tillDateData.reduce((sum, item) => sum + parseInt(item.TotalSBY || 0), 0);
    const utilizationTillDate = sumTotalTillDate > 0 ? Math.round((sumUtilizedTillDate / sumTotalTillDate) * 100) : 0;

    return {
      today: utilizationToday,
      tillDate: utilizationTillDate
    };
  }, [filteredUtilizationData, todayFormatted, firstDayOfMonth, today]);

  // Standby count calculations
  const standbyCountStats = useMemo(() => {
    // Today's standby count
    const todayData = filteredUtilizationData.filter(item => item.Date === todayFormatted);
    const standbyCountToday = todayData.reduce((sum, item) => sum + parseInt(item.TotalSBY || 0), 0);

    // Till date standby count
    const tillDateData = filteredUtilizationData.filter(item => {
      const [day, month, year] = item.Date.split('-');
      const itemDate = new Date(`${year}-${month}-${day}`);
      return itemDate >= firstDayOfMonth && itemDate <= today;
    });
    const standbyCountTillDate = tillDateData.reduce((sum, item) => sum + parseInt(item.TotalSBY || 0), 0);

    return {
      today: standbyCountToday,
      tillDate: standbyCountTillDate
    };
  }, [filteredUtilizationData, todayFormatted, firstDayOfMonth, today]);

  // Chart data calculations
  const standbyUtilizationData = useMemo(() => {
    if (!filteredUtilizationData.length) {
      return [];
    }
    const dutyTypes = [
      ...new Set(filteredUtilizationData.map((item) => item.SBY_Code)),
    ];
    const result = dutyTypes.map((type) => {
      const filteredData = filteredUtilizationData.filter(
        (item) => item.SBY_Code === type
      );
      const totalSBY = filteredData.reduce(
        (sum, item) => sum + parseInt(item.TotalSBY || 0),
        0
      );
      const utilizedSBY = filteredData.reduce(
        (sum, item) => sum + parseInt(item.UtilizedSBY || 0),
        0
      );
      const unUtilizedSBY = filteredData.reduce(
        (sum, item) => sum + parseInt(item.UnUtilizedSBY || 0),
        0
      );
      return {
        dutyType: type,
        totalSBY,
        utilizedSBY,
        unUtilizedSBY,
        utilizedPercentage:
          totalSBY > 0 ? Math.round((utilizedSBY / totalSBY) * 100) : 0,
        unUtilizedPercentage:
          totalSBY > 0 ? Math.round((unUtilizedSBY / totalSBY) * 100) : 0,
      };
    });
    return result;
  }, [filteredUtilizationData]);

  const standbyTimeDistributionData = useMemo(() => {
    if (
      !filteredStandbyTimeDistributionData ||
      !Array.isArray(filteredStandbyTimeDistributionData)
    ) {
      return [];
    }
    const timeSlotMap = new Map();
    filteredStandbyTimeDistributionData.forEach((item) => {
      const timeSlot = item.TimeSlot;
      const currentTotal = timeSlotMap.get(timeSlot) || 0;
      timeSlotMap.set(
        timeSlot,
        currentTotal + parseInt(item.TotalStandbys || 0)
      );
    });
    const uniqueTimeSlots = Array.from(timeSlotMap.keys());
    uniqueTimeSlots.sort((a, b) => {
      const getStartTime = (slot) => {
        const match = slot.match(/(\d{1,2}):(\d{2})/);
        if (match) {
          const hours = parseInt(match[1]);
          const minutes = parseInt(match[2]);
          return hours * 60 + minutes;
        }
        return 0;
      };
      return getStartTime(a) - getStartTime(b);
    });
    const totalAllStandbys = Array.from(timeSlotMap.values()).reduce(
      (sum, total) => sum + total,
      0
    );
    const result = uniqueTimeSlots.map((timeSlot) => {
      const totalStandbys = timeSlotMap.get(timeSlot);
      const percentage =
        totalAllStandbys > 0
          ? Math.round((totalStandbys / totalAllStandbys) * 100)
          : 0;
      return {
        timeSlot,
        totalStandbys,
        percentage,
      };
    });
    return result;
  }, [filteredStandbyTimeDistributionData]);

  const totalAllStandbys = useMemo(() => {
    return standbyTimeDistributionData.reduce(
      (sum, item) => sum + item.totalStandbys,
      0
    );
  }, [standbyTimeDistributionData]);

  const standbyConversionData = useMemo(() => {
    if (
      !filteredStandbyConversionChar3Data ||
      !Array.isArray(filteredStandbyConversionChar3Data)
    ) {
      return [];
    }
    const dutyTypes = [
      ...new Set(
        filteredStandbyConversionChar3Data.map((item) => item.ActualDutyType)
      ),
    ];
    const totalCountConverted = filteredStandbyConversionChar3Data.reduce(
      (sum, item) => sum + parseInt(item.CountConverted || 0),
      0
    );
    const result = dutyTypes.map((type) => {
      const filteredData = filteredStandbyConversionChar3Data.filter(
        (item) => item.ActualDutyType === type
      );
      const countConverted = filteredData.reduce(
        (sum, item) => sum + parseInt(item.CountConverted || 0),
        0
      );
      const percentage =
        totalCountConverted > 0
          ? Math.round((countConverted / totalCountConverted) * 100)
          : 0;
      return {
        dutyType: type,
        countConverted,
        totalConverted: totalCountConverted,
        percentage,
      };
    });
    return result;
  }, [filteredStandbyConversionChar3Data]);

  const dailyUtilizationTrendData = useMemo(() => {
    if (
      !filteredStandByTrendChar4Data ||
      !Array.isArray(filteredStandByTrendChar4Data)
    ) {
      return [];
    }
    const dates = [
      ...new Set(filteredStandByTrendChar4Data.map((item) => item.Date)),
    ].sort();
    const result = dates.map((date) => {
      const filteredData = filteredStandByTrendChar4Data.filter(
        (item) => item.Date === date
      );
      const totalSBY = filteredData.reduce(
        (sum, item) => sum + parseInt(item.TotalSBY || 0),
        0
      );
      const utilizedSBY = filteredData.reduce(
        (sum, item) => sum + parseInt(item.UtilizedSBY || 0),
        0
      );
      const utilizationPercentage =
        totalSBY > 0 ? Math.round((utilizedSBY / totalSBY) * 100) : 0;
      return {
        date,
        totalSBY,
        utilizedSBY,
        utilizationPercentage,
      };
    });
    return result;
  }, [filteredStandByTrendChar4Data]);

  const uniqueAvailableCount = useMemo(() => {
    if (!standByCrewData || !Array.isArray(standByCrewData)) return 0;
    const crewMap = new Map();
    standByCrewData.forEach((crew) => {
      let match = true;
      if (filters.station.length > 0) {
        match = match && filters.station.includes(crew.DutyStation);
      }
      if (filters.fleet.length > 0) {
        match = match && filters.fleet.includes(crew.Fleet);
      }
      if (filters.vacancyType.length > 0) {
        match = match && filters.vacancyType.includes(crew.Rank);
      }
      if (filters.date.length > 0) {
        match = match && filters.date.includes(normalizeDate(crew.Date));
      }
      if (match && crew.ID && crew.Date) {
        const uniqueKey = `${crew.ID}-${normalizeDate(crew.Date)}`;
        crewMap.set(uniqueKey, true);
      }
    });
    return crewMap.size;
  }, [standByCrewData, filters]);

  const standbyAvailable = useMemo(() => {
    if (!standByCrewData || !Array.isArray(standByCrewData)) return [];
    const filteredData = standByCrewData.filter((crew) => {
      let match = true;
      if (filters.station.length > 0) {
        match = match && filters.station.includes(crew.DutyStation);
      }
      if (filters.fleet.length > 0) {
        match = match && filters.fleet.includes(crew.Fleet);
      }
      if (filters.vacancyType.length > 0) {
        match = match && filters.vacancyType.includes(crew.Rank);
      }
      if (filters.date.length > 0) {
        match = match && filters.date.includes(normalizeDate(crew.Date));
      }
      return match;
    });
    const colorPalette = [
      { color: "#f59e0b", bgColor: "#fef3c7" },
      { color: "#3b82f6", bgColor: "#dbeafe" },
      { color: "#10b981", bgColor: "#d1fae5" },
      { color: "#ec4899", bgColor: "#fce7f3" },
      { color: "#8b5cf6", bgColor: "#ede9fe" },
      { color: "#ef4444", bgColor: "#fee2e2" },
      { color: "#14b8a6", bgColor: "#ccfbf1" },
      { color: "#f97316", bgColor: "#ffedd5" },
    ];
    const uniqueSBYCodes = [
      ...new Set(
        filteredData
          .filter((crew) => crew.SBY_Code)
          .map((crew) => crew.SBY_Code)
      ),
    ];
    const colorMap = uniqueSBYCodes.reduce((acc, code, index) => {
      const colorIndex = index % colorPalette.length;
      acc[code] = colorPalette[colorIndex];
      return acc;
    }, {});
    const groups = filteredData.reduce((acc, crew) => {
      const type = crew.SBY_Code || "UNKNOWN";
      const crewId = crew.ID?.trim();
      const date = normalizeDate(crew.Date);
      if (!crewId || !date) return acc;
      const compositeKey = `${crewId}_${date}_${type}`;
      if (!acc[type]) {
        acc[type] = { type, count: 0, uniqueCrewDates: new Set() };
      }
      acc[type].uniqueCrewDates.add(compositeKey);
      return acc;
    }, {});
    return Object.keys(groups).map((type) => {
      const colors = colorMap[type] || { color: "#6b7280", bgColor: "#f3f4f6" };
      return {
        type,
        count: groups[type].uniqueCrewDates.size,
        color: colors.color,
        bgColor: colors.bgColor,
      };
    });
  }, [standByCrewData, filters]);

  const flightData = useMemo(() => {
    if (!vacantComplement || !Array.isArray(vacantComplement)) {
      return [];
    }
    return vacantComplement.map((flight) => {
      const dateObj = new Date(flight.Date);
      const displayDate = dateObj
        .toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
        .split("/")
        .join("-");
      const sortDate = normalizeDate(flight.Date);
      return {
        flightNumber: flight.FlightNumber,
        fleet: flight.Fleet,
        date: displayDate,
        sortDate: sortDate,
        departure: flight.Departure,
        arrival: flight.Arrival,
        startTime: flight.StartTime,
        endTime: flight.EndTime,
        status: "scheduled",
        tailNumber: flight.TailNumber,
        flightKey: flight.FlightKey,
        vacancies: {
          CP: flight.Vacant_PIC,
          FO: flight.Vacant_CoPilot,
          CC: flight.Vacant_CC,
          SCC: flight.Vacant_SCC,
        },
      };
    });
  }, [vacantComplement]);

  const filteredFlightData = useMemo(() => {
    return flightData.filter((flight) => {
      let match = true;
      if (filters.flightNumber.length > 0) {
        match = match && filters.flightNumber.includes(flight.flightNumber);
      }
      if (filters.station.length > 0) {
        match = match && filters.station.includes(flight.departure);
      }
      if (filters.fleet.length > 0) {
        match = match && filters.fleet.includes(flight.fleet);
      }
      if (filters.vacancyType.length > 0) {
        const hasVacancy = filters.vacancyType.some(
          (type) => flight.vacancies[type] > 0
        );
        match = match && hasVacancy;
      }
      if (filters.date.length > 0) {
        match = match && filters.date.includes(flight.sortDate);
      }
      return match;
    });
  }, [flightData, filters]);

  const totalVacancies = useMemo(() => {
    return filteredFlightData.reduce((total, flight) => {
      let sum = 0;
      if (filters.vacancyType.length > 0) {
        filters.vacancyType.forEach((type) => {
          sum += flight.vacancies[type] || 0;
        });
      } else {
        sum +=
          (flight.vacancies.CP || 0) +
          (flight.vacancies.FO || 0) +
          (flight.vacancies.CC || 0) +
          (flight.vacancies.SCC || 0);
      }
      return total + sum;
    }, 0);
  }, [filteredFlightData, filters.vacancyType]);

  const uniqueFlightCount = useMemo(() => {
    const uniqueFlights = filteredFlightData.map(
      (flight) => flight.flightNumber
    );
    return uniqueFlights.length;
  }, [filteredFlightData]);

  const sortedFlightData = useMemo(() => {
    if (!sortConfig.key) return filteredFlightData;
    return [...filteredFlightData].sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];
      if (sortConfig.key === "date") {
        aValue = a.sortDate;
        bValue = b.sortDate;
      }
      if (sortConfig.key.includes(".")) {
        const [parent, child] = sortConfig.key.split(".");
        aValue = a[parent][child];
        bValue = b[parent][child];
      }
      if (sortConfig.key === "sector") {
        aValue = `${a.departure} → ${a.arrival}`;
        bValue = `${b.departure} → ${b.arrival}`;
      }
      if (aValue < bValue) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
  }, [filteredFlightData, sortConfig]);

  const sampleCrewData = useMemo(() => {
    if (!standByCrewData || !Array.isArray(standByCrewData)) {
      return [];
    }
    const filteredData = standByCrewData.filter((crew) => {
      let match = true;
      if (filters.station.length > 0) {
        match = match && filters.station.includes(crew.DutyStation);
      }
      if (filters.fleet.length > 0) {
        match = match && filters.fleet.includes(crew.Fleet);
      }
      if (filters.vacancyType.length > 0) {
        match = match && filters.vacancyType.includes(crew.Rank);
      }
      if (filters.date.length > 0) {
        match = match && filters.date.includes(normalizeDate(crew.Date));
      }
      return match;
    });
    return filteredData
      .filter((crew) => crew.ID && crew.Name && crew.Rank)
      .map((crew) => ({
        id: crew.ID || "N/A",
        name: crew.Name || "Unknown",
        rank: crew.Rank || "N/A",
        fleet: crew.Fleet || "N/A",
        base: crew.DutyStation || "N/A",
        crewStatus: crew.CrewStatus || "Available",
        sbyCode: crew.SBY_Code || "N/A",
        startTime: crew.StartTime || "N/A",
        endTime: crew.EndTime || "N/A",
        flightKey: crew.FlightKey || null,
        date: crew.Date || null,
      }));
  }, [standByCrewData, filters]);

  const filteredCrewData = useMemo(() => {
    if (!selectedStandbyType) return sampleCrewData;
    return sampleCrewData.filter(
      (crew) => crew.sbyCode === selectedStandbyType
    );
  }, [selectedStandbyType, sampleCrewData]);

  const complementaryVacancyData = useMemo(() => {
    if (!filteredFlightData || !Array.isArray(filteredFlightData)) {
      const defaultTypes =
        filters.vacancyType.length > 0
          ? filters.vacancyType
          : ["CP", "FO", "CC", "SCC"];
      return defaultTypes.map((type) => ({ label: type, value: 0 }));
    }
    const totals = filteredFlightData.reduce((acc, flight) => {
      const types =
        filters.vacancyType.length > 0
          ? filters.vacancyType
          : ["CP", "FO", "CC", "SCC"];
      types.forEach((type) => {
        acc[type] = (acc[type] || 0) + (flight.vacancies[type] || 0);
      });
      return acc;
    }, {});
    const types =
      filters.vacancyType.length > 0
        ? filters.vacancyType
        : ["CP", "FO", "CC", "SCC"];
    return types.map((type) => ({
      label: type,
      value: totals[type] || 0,
    }));
  }, [filteredFlightData, filters.vacancyType]);

  const handleChartClick = useCallback(
    (event, chartContext, config) => {
      if (config.dataPointIndex !== undefined) {
        const rankLabels = complementaryVacancyData.map((item) => item.label);
        setSelectedRank(rankLabels[config.dataPointIndex]);
        setVacancyPopupOpen(true);
      }
    },
    [complementaryVacancyData, setSelectedRank, setVacancyPopupOpen]
  );

  const chartOptions = useMemo(
    () => ({
      type: "bar",
      chart: {
        height: 200,
        toolbar: { show: false },
        background: "transparent",
        events: {
          dataPointSelection: handleChartClick,
        },
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "60%",
          borderRadius: 8,
          distributed: true,
        },
      },
      dataLabels: {
        enabled: true,
        style: {
          colors: ["#fff"],
          fontWeight: "bold",
          fontSize: "12px",
        },
      },
      stroke: {
        show: false,
      },
      xaxis: {
        categories: complementaryVacancyData.map((item) => item.label),
        labels: {
          style: {
            colors: "#64748b",
            fontWeight: "600",
          },
        },
      },
      yaxis: {
        labels: {
          style: {
            colors: "#64748b",
          },
        },
      },
      fill: {
        opacity: 1,
      },
      colors: complementaryVacancyData.map((item) => {
        const colors = {
          CP: "#3b82f6",
          FO: "#10b981",
          CC: "#f59e0b",
          SCC: "#8b5cf6",
        };
        return colors[item.label] || "#6b7280";
      }),
      grid: {
        borderColor: "#f1f5f9",
        strokeDashArray: 3,
      },
      tooltip: {
        theme: "dark",
        style: {
          fontSize: "12px",
        },
      },
    }),
    [complementaryVacancyData, handleChartClick]
  );

  const chartSeries = useMemo(
    () => [
      {
        name: "Vacancy",
        data: complementaryVacancyData.map((item) => item.value),
      },
    ],
    [complementaryVacancyData]
  );

  const utilizationChartOptions = {
    chart: {
      type: "bar",
      height: 350,
      toolbar: { show: false },
      stacked: true,
      background: "transparent",
      fontFamily: "Montserrat",
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "65%",
        borderRadius: 6,
        dataLabels: {
          position: "top",
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (value) {
        return `${value}%`;
      },
      style: {
        colors: ["#f5f5f5"],
        fontSize: "12px",
        fontWeight: "bold",
        fontFamily: "Montserrat",
      },
    },
    stroke: {
      show: false,
    },
    xaxis: {
      categories: standbyUtilizationData.map((item) => item.dutyType),
      labels: {
        style: {
          colors: "#000",
          fontWeight: "700",
          fontFamily: "Montserrat",
        },
      },
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 4,
      labels: {
        style: {
          colors: "#000",
          fontFamily: "Montserrat",
          fontWeight: "700",
        },
        formatter: (value) => `${value}%`,
      },
    },
    fill: {
      opacity: 1,
    },
    legend: {
      position: "bottom",
      horizontalAlign: "center",
      labels: {
        colors: "#000",
        fontWeight: "600",
        fontFamily: "Montserrat",
      },
    },
    grid: {
      borderColor: "#f1f5f9",
      strokeDashArray: 3,
    },
    colors: ["#10b981", "#ef4444"],
    tooltip: {
      theme: "dark",
      style: {
        fontFamily: "Montserrat",
      },
      y: {
        formatter: function (value, { seriesIndex, dataPointIndex }) {
          const dataItem = standbyUtilizationData[dataPointIndex];
          if (seriesIndex === 0) {
            return `${dataItem.utilizedSBY} (${value}%)`;
          } else {
            return `${dataItem.unUtilizedSBY} (${value}%)`;
          }
        },
      },
    },
  };

  const utilizationChartSeries = [
    {
      name: "Utilized",
      data: standbyUtilizationData.map((item) => item.utilizedPercentage),
    },
    {
      name: "Un-utilized",
      data: standbyUtilizationData.map((item) => item.unUtilizedPercentage),
    },
  ];

  const timeDistributionChartOptions = {
    chart: {
      type: "bar",
      height: 350,
      toolbar: { show: false },
      background: "transparent",
      fontFamily: "Montserrat",
    },
    plotOptions: {
      bar: {
        horizontal: true,
        columnWidth: "60%",
        borderRadius: 8,
        dataLabels: {
          position: "center",
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => {
        const percentage =
          totalAllStandbys > 0 ? Math.round((val / totalAllStandbys) * 100) : 0;
        return `${percentage}%`;
      },
      offsetX: 25,
      style: {
        fontSize: "12px",
        colors: ["#000"],
        fontWeight: "bold",
        fontFamily: "Montserrat",
      },
    },
    xaxis: {
      categories: standbyTimeDistributionData.map((item) => item.timeSlot),
      labels: {
        style: {
          colors: "#000",
          fontWeight: "600",
          fontFamily: "Montserrat",
        },
      },
    },
    yaxis: {
      labels: {
        style: {
          colors: "#000",
          fontWeight: "700",
          fontFamily: "Montserrat",
        },
      },
    },
    fill: {
      opacity: 1,
    },
    colors: ["#00C1D4"],
    grid: {
      borderColor: "#f1f5f9",
      strokeDashArray: 3,
    },
    tooltip: {
      theme: "dark",
      style: {
        fontFamily: "Montserrat",
      },
      y: {
        formatter: (value) => {
          const percentage =
            totalAllStandbys > 0
              ? Math.round((value / totalAllStandbys) * 100)
              : 0;
          return `${value} (${percentage}%)`;
        },
      },
    },
  };

  const timeDistributionChartSeries = [
    {
      name: "Total Standbys",
      data: standbyTimeDistributionData.map((item) => item.totalStandbys),
    },
  ];

  const conversionChartOptions = {
    chart: {
      type: "bar",
      height: 350,
      toolbar: { show: false },
      background: "transparent",
      fontFamily: "Montserrat",
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "60%",
        borderRadius: 8,
        dataLabels: {
          position: "top",
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${val}%`,
      offsetY: -20,
      style: {
        fontSize: "12px",
        colors: ["#1f2937"],
        fontWeight: "bold",
        fontFamily: "Montserrat",
      },
    },
    xaxis: {
      categories: standbyConversionData.map((item) => item.dutyType),
      labels: {
        style: {
          colors: "#000",
          fontWeight: "700",
          fontFamily: "Montserrat",
        },
      },
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 4,
      labels: {
        style: {
          colors: "#000",
          fontWeight: "700",
          fontFamily: "Montserrat",
        },
        formatter: (value) => `${value}%`,
      },
    },
    fill: {
      opacity: 1,
    },
    colors: ["#8b5cf6"],
    grid: {
      borderColor: "#f1f5f9",
      strokeDashArray: 3,
    },
    tooltip: {
      theme: "dark",
      y: {
        formatter: (value) => `${value}%`,
      },
    },
  };

  const conversionChartSeries = [
    {
      name: "Percentage",
      data: standbyConversionData.map((item) => item.percentage),
    },
  ];

  const trendChartOptions = {
    chart: {
      type: "line",
      height: 350,
      zoom: { enabled: false },
      toolbar: { show: false },
      background: "transparent",
      fontFamily: "Montserrat",
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "60%",
        borderRadius: 8,
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
      width: 3,
    },
    xaxis: {
      categories: dailyUtilizationTrendData.map((item) => item.date),
      labels: {
        style: {
          colors: "#000",
          fontWeight: "600",
          fontFamily: "Montserrat",
        },
      },
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 4,
      labels: {
        style: {
          colors: "#000",
          fontFamily: "Montserrat",
          fontWeight: "700",
        },
        formatter: (value) => `${value}%`,
      },
    },
    fill: {
      opacity: 1,
    },
    colors: ["#10b981"],
    grid: {
      borderColor: "#f1f5f9",
      strokeDashArray: 3,
    },
    tooltip: {
      theme: "dark",
      style: { fontFamily: "Montserrat" },
      y: {
        formatter: (value) => `${value}%`,
      },
    },
  };

  const trendChartSeries = [
    {
      name: "Utilization %",
      data: dailyUtilizationTrendData.map((item) => item.utilizationPercentage),
    },
  ];

  const getRankColor = (rank) => {
    const colors = {
      CP: "#3b82f6",
      FO: "#10b981",
      CC: "#f59e0b",
      SCC: "#8b5cf6",
    };
    return colors[rank] || "#6b7280";
  };

  const getSbyTypeColor = (type) => {
    const colors = {
      DOM_SBY: "#10b981",
      AIRPORT_SBY: "#ec4899",
      HOME_SBY: "#8b5cf6",
      TRG_SBY: "#f59e0b",
      INT_SBY: "#3b82f6",
    };
    return colors[type] || "#6b7280";
  };

  const getCrewStatusColor = (status) => {
    const colors = {
      Available: "#10b981",
      Training: "#f59e0b",
      Off: "#6b7280",
      Leave: "#ef4444",
    };
    return colors[status] || "#6b7280";
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100%",
        backgroundColor: "#f8fafc",
      }}
    >
      <Navbar name="Standby Dashboard" loadDate={STANDBYLastUpdate} />
      {isInitialLoading ? (
        <StandbyLoader />
      ) : (
        <>
          <Container
            maxWidth="xxl"
            sx={{
              flexGrow: 1,
              py: 2,
            }}
          >
            <FilterCard
              viewMode={viewMode}
              loadDate={STANDBYLastUpdate}
              handleViewModeChange={handleViewModeChange}
              filters={filters}
              handleFilterChange={handleFilterChange}
              handleResetFilters={handleResetFilters}
              filterOptions={filterOptions}
            />
            <StatsCards
              viewMode={viewMode}
              utilizationToday={utilizationStats.today}
              utilizationTillDate={utilizationStats.tillDate}
              standbyCountToday={standbyCountStats.today}
              standbyCountTillDate={standbyCountStats.tillDate}
              uniqueFlightCount={uniqueFlightCount}
              totalVacancies={totalVacancies}
              availabilityCount={uniqueAvailableCount}
            />
            {viewMode === "utilization" ? (
              <AnalyticsCharts
                utilizationChartOptions={utilizationChartOptions}
                utilizationChartSeries={utilizationChartSeries}
                timeDistributionChartOptions={timeDistributionChartOptions}
                timeDistributionChartSeries={timeDistributionChartSeries}
                conversionChartOptions={conversionChartOptions}
                conversionChartSeries={conversionChartSeries}
                trendChartOptions={trendChartOptions}
                trendChartSeries={trendChartSeries}
              />
            ) : (
              <>
                {filteredFlightData.length === 0 ? (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      my: 5,
                    }}
                  >
                    <Grow in={true} timeout={500}>
                      <Alert
                        severity="info"
                        sx={{
                          borderRadius: 2,
                          fontSize: "1.1rem",
                          py: 2,
                          px: 4,
                          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <Box
                            component="span"
                            sx={{
                              fontSize: "1.5rem",
                              mr: 2,
                              animation: "pulse 2s infinite",
                            }}
                          >
                            ℹ️
                          </Box>
                          <Typography variant="body1" fontWeight="500">
                            No Flights with Vacant Complements on given date
                          </Typography>
                        </Box>
                      </Alert>
                    </Grow>
                  </Box>
                ) : (
                  <>
                    <FlightTable
                      sortedFlightData={sortedFlightData}
                      handleRowClick={handleRowClick}
                      sortConfig={sortConfig}
                      handleSort={handleSort}
                    />
                    <Grid container spacing={3} sx={{ mb: 3 }}>
                      <Grid size={{ xs: 12, sm: 3 }}>
                        <VacancyChart
                          chartOptions={chartOptions}
                          chartSeries={chartSeries}
                          vacantComplement={vacantComplement?.length}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 9 }}>
                        <StandbyCrew
                          standbyAvailable={standbyAvailable}
                          selectedStandbyType={selectedStandbyType}
                          handleStandbyTypeClick={handleStandbyTypeClick}
                          filteredCrewData={filteredCrewData}
                          sampleCrewDataLength={sampleCrewData.length}
                          getRankColor={getRankColor}
                          getCrewStatusColor={getCrewStatusColor}
                        />
                      </Grid>
                    </Grid>
                  </>
                )}
              </>
            )}
          </Container>
          <FlightPopup
            popupOpen={popupOpen}
            handleClosePopup={handleClosePopup}
            selectedFlight={selectedFlight}
            sampleCrewData={sampleCrewData}
            getRankColor={getRankColor}
            getCrewStatusColor={getCrewStatusColor}
            getSbyTypeColor={getSbyTypeColor}
          />
          <VacancyPopup
            vacancyPopupOpen={vacancyPopupOpen}
            setVacancyPopupOpen={setVacancyPopupOpen}
            selectedRank={selectedRank}
            flightData={filteredFlightData}
          />
        </>
      )}
      {/* Snackbar for empty data alert */}
      <Snackbar
        open={showEmptyDataAlert}
        autoHideDuration={5000}
        onClose={() => setShowEmptyDataAlert(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        TransitionComponent={Fade}
      >
        <Alert
          severity="warning"
          onClose={() => setShowEmptyDataAlert(false)}
          sx={{
            borderRadius: 2,
            boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
            "& .MuiAlert-message": {
              fontSize: "1rem",
              fontWeight: 500,
            },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Box
              component="span"
              sx={{
                fontSize: "1.5rem",
                mr: 2,
                animation: "pulse 2s infinite",
              }}
            >
              ⚠️
            </Box>
            <Typography variant="body1">
              No flight vacancy data available.
            </Typography>
          </Box>
        </Alert>
      </Snackbar>
      {/* Snackbar for periodic refresh */}
      <Snackbar
        open={showRefreshAlert}
        autoHideDuration={5000}
        onClose={() => setShowRefreshAlert(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        TransitionComponent={Fade}
      >
        <Alert
          severity="info"
          onClose={() => setShowRefreshAlert(false)}
          sx={{
            borderRadius: 2,
            boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
            "& .MuiAlert-message": {
              fontSize: "1rem",
              fontWeight: 500,
            },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Box
              component="span"
              sx={{
                fontSize: "1.5rem",
                mr: 2,
                animation: "pulse 2s infinite",
              }}
            >
              🔄
            </Box>
            <Typography variant="body1">
              Refreshing standby crew and vacancy data...
            </Typography>
          </Box>
        </Alert>
      </Snackbar>
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
    </Box>
  );
};

export default StandbyUtilization;