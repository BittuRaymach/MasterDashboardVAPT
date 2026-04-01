import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import ReactApexChart from "react-apexcharts";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import Navbar from "../components/Navbar";
import PaternityLeaveTable from "../components/LeaveBalanceTracker/PaternityLeaveTable";
import LeaveBalanceTable from "../components/LeaveBalanceTracker/LeaveBalanceTable";
import LeaveBalanceFilter from "../components/LeaveBalanceTracker/LeaveBalanceFilter";
import { useDispatch, useSelector } from "react-redux";
import { fetchLeaveDistribution } from "../app/features/LeaveBalanceTracker/getLeaveDistributionSlice";
import { fetchLeavePATL } from "../app/features/LeaveBalanceTracker/getLeavePATLSlice";
import { fetchLeaveRoster } from "../app/features/LeaveBalanceTracker/getLeaveRosterSlice";
import { fetchLeaveBalance } from "../app/features/LeaveBalanceTracker/getLeaveBalanceSlice";
import LeaveRosterTable from "../components/LeaveBalanceTracker/LeaveRosterTable";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { ExportToExcel } from "../components/ExportComponent";
import { useAuth } from "../Context/AuthUtils";

// Register Chart.js components and datalabels plugin
ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

const LeaveBalanceTracker = () => {
  const dispatch = useDispatch();
  const hasMounted = useRef(false); // Prevent double mounting

  const { data: leaveDistributionData } = useSelector(
    (state) => state.leaveDistribution
  );
  const { data: patlData } = useSelector((state) => state.leavePATL);
  const { data: leaveRoster } = useSelector((state) => state.leaveRoster);
  const { data: leaveBalance } = useSelector((state) => state.leaveBalance);
  const { userAccessData } = useAuth();

  const [filteredData, setFilteredData] = useState(null);
  const [filteredMonthData, setFilteredMonthData] = useState(null);
  const [filteredLeaveBalanceData, setFilteredLeaveBalanceData] =
    useState(null);
  const [filteredLeaveRosterData, setFilteredLeaveRosterData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupTitle, setPopupTitle] = useState("");
  const [popupData, setPopupData] = useState([]);
  const [filterDates, setFilterDates] = useState({
    startDate: null,
    endDate: null,
  });

  const currentDate = new Date().toISOString().split("T")[0];
  const { loadDate } = useAuth();

  // Extract FD Dashboard last updated date
  const LeaveDashboardLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "LeaveDashboard")?.lastupdated
    : undefined;

  // Optimized data fetching with parallel requests and caching
  useEffect(() => {
    // Prevent double mounting in React Strict Mode
    if (hasMounted.current) return;
    hasMounted.current = true;

    setIsLoading(true);
    const fetchData = async () => {
      try {
        await Promise.all([
          dispatch(fetchLeaveDistribution()).unwrap(),
          dispatch(fetchLeavePATL()).unwrap(),
          dispatch(fetchLeaveRoster()).unwrap(),
          dispatch(fetchLeaveBalance()).unwrap(),
        ]);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    // Set up interval for refreshing data
    const intervalId = setInterval(fetchData, 1800000); // 30 minutes
    return () => clearInterval(intervalId);
  }, [dispatch]);

  // Initialize filtered data after fetching
  useEffect(() => {
    if (!isLoading && leaveDistributionData && leaveRoster && leaveBalance) {
      setFilteredData(leaveDistributionData);
      setFilteredMonthData(leaveDistributionData);
      setFilteredLeaveBalanceData(leaveBalance);
      setFilteredLeaveRosterData(leaveRoster);
    }
  }, [isLoading, leaveDistributionData, leaveRoster, leaveBalance]);

  // Determine button visibility based on userAccessData
  const adminDashboards =
    Array.isArray(userAccessData) && userAccessData[0]?.admin_dashboards
      ? userAccessData[0].admin_dashboards.split(",").map((item) => item.trim())
      : [];

  // Memoized summary statistics with optimized calculations
  const summaryStats = useMemo(() => {
    const stats = {
      crewOnLeave: 0,
      negativeHeadCount: 0,
      pl: 0,
      plDays: 0,
      cl: 0,
      clDays: 0,
      sl: 0,
      slDays: 0,
      patl: 0,
      patlDays: 0,
      ml: 0,
      mlDays: 0,
      lwp: 0,
      lwpDays: 0,
      uniqueCrewOnLeave: 0,
      totalCrew: 0,
      crewPercentage: 0,
      totalDays: 0,
    };
    const crewSet = new Set();

    if (
      Array.isArray(filteredLeaveRosterData) &&
      filteredLeaveRosterData.length > 0
    ) {
      // Use for...of for better performance with large arrays
      for (const item of filteredLeaveRosterData) {
        const id = item.ID;
        if (id) crewSet.add(id);

        const leaveStart = new Date(item.LeaveStart);
        const leaveEnd = new Date(item.LeaveEnd);
        leaveStart.setHours(0, 0, 0, 0);
        leaveEnd.setHours(0, 0, 0, 0);

        let effectiveStart = leaveStart;
        let effectiveEnd = leaveEnd;
        if (filterDates.startDate && filterDates.endDate) {
          const filterStart = new Date(filterDates.startDate);
          const filterEnd = new Date(filterDates.endDate);
          filterStart.setHours(0, 0, 0, 0);
          filterEnd.setHours(0, 0, 0, 0);
          effectiveStart = leaveStart > filterStart ? leaveStart : filterStart;
          effectiveEnd = leaveEnd < filterEnd ? leaveEnd : filterEnd;
          if (effectiveStart > effectiveEnd) continue;
        }

        const days =
          Math.round((effectiveEnd - effectiveStart) / (1000 * 60 * 60 * 24)) +
          1;
        if (days <= 0) continue;

        stats.totalDays += days;
        const code = item?.LeaveType?.toUpperCase();
        switch (code) {
          case "PL":
            stats.pl += 1;
            stats.plDays += days;
            break;
          case "CL":
            stats.cl += 1;
            stats.clDays += days;
            break;
          case "SL":
            stats.sl += 1;
            stats.slDays += days;
            break;
          case "PATL":
          case "PATERNITY":
            stats.patl += 1;
            stats.patlDays += days;
            break;
          case "ML":
          case "MATERNITY":
            stats.ml += 1;
            stats.mlDays += days;
            break;
          case "LWP":
            stats.lwp += 1;
            stats.lwpDays += days;
            break;
          default:
            break;
        }
      }
      stats.crewOnLeave = crewSet.size;
      stats.uniqueCrewOnLeave = crewSet.size;
    }

    if (Array.isArray(filteredData) && filteredData.length > 0) {
      stats.totalCrew = filteredData.reduce((sum, item) => {
        return typeof item.TotalCrew === "number" ? sum + item.TotalCrew : sum;
      }, 0);
    }

    stats.crewPercentage =
      stats.totalCrew > 0
        ? ((stats.uniqueCrewOnLeave / stats.totalCrew) * 100).toFixed(2)
        : 0;

    if (
      Array.isArray(filteredLeaveBalanceData) &&
      filteredLeaveBalanceData.length > 0
    ) {
      stats.negativeHeadCount = filteredLeaveBalanceData.reduce(
        (count, item) => count + (item["IS_Negative"] > 0 ? 1 : 0),
        0
      );
    }

    return stats;
  }, [
    filteredLeaveRosterData,
    filteredData,
    filteredLeaveBalanceData,
    filterDates,
  ]);

  // Memoized monthly data for chart with optimized calculations
  const monthlyData = useMemo(() => {
    if (
      !filteredMonthData ||
      !Array.isArray(filteredMonthData) ||
      filteredMonthData.length === 0
    ) {
      return {
        series: [{ name: "Leave Count", data: [] }],
        options: {
          chart: {
            type: "area",
            toolbar: { show: false },
            zoom: { enabled: false },
          },
          stroke: { curve: "smooth", width: 3, lineCap: "round" },
          fill: {
            type: "gradient",
            gradient: {
              shadeIntensity: 1,
              opacityFrom: 0.7,
              opacityTo: 0.3,
              stops: [0, 90, 100],
            },
          },
          grid: {
            xaxis: { lines: { show: true } },
            yaxis: { lines: { show: true } },
            padding: { top: 5, right: 25, bottom: 5, left: 15 },
          },
          markers: { size: 5, strokeWidth: 2, strokeColors: "#000" },
          dataLabels: { enabled: false },
          colors: ["#f85a3e"],
          xaxis: {
            type: "numeric",
            min: 1,
            max: 31,
            tickAmount: 30,
            title: {
              text: "Loading...",
              style: {
                fontFamily: "Montserrat",
                fontWeight: 600,
                fontSize: "14px",
              },
            },
          },
          yaxis: { show: false, min: 0, max: 10, tickAmount: 5 },
          tooltip: { enabled: false },
        },
      };
    }

    const currentDate = new Date();
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    const daysData = Array(daysInMonth).fill(0);
    const uniqueLeavesPerDay = Array(daysInMonth)
      .fill()
      .map(() => new Set());

    // Optimized loop for processing monthly data
    for (const item of filteredMonthData) {
      const date = new Date(item.LeaveDate);
      if (
        !isNaN(date.getTime()) &&
        date.getMonth() === month &&
        date.getFullYear() === year
      ) {
        const dayIndex = date.getDate() - 1;
        if (dayIndex >= 0 && dayIndex < daysInMonth) {
          const leaveIds = item.TotalLeaves ? item.TotalLeaves.split(",") : [];
          for (const leaveId of leaveIds) {
            uniqueLeavesPerDay[dayIndex].add(leaveId);
          }
          daysData[dayIndex] = uniqueLeavesPerDay[dayIndex].size;
        }
      }
    }

    const maxLeaveCount = Math.max(...daysData, 1);
    const yAxisMax = Math.ceil(maxLeaveCount * 1.2);
    const tickAmount = Math.min(Math.max(Math.floor(maxLeaveCount / 2), 4), 10);

    return {
      series: [{ name: "Leave Count", data: daysData }],
      options: {
        chart: {
          type: "area",
          toolbar: { show: false },
          zoom: { enabled: false },
          animations: { enabled: true, easing: "easeinout", speed: 500 },
        },
        stroke: { curve: "smooth", width: 3, lineCap: "round" },
        fill: {
          type: "gradient",
          gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.7,
            opacityTo: 0.3,
            stops: [0, 90, 100],
          },
        },
        grid: {
          xaxis: { lines: { show: true } },
          yaxis: { lines: { show: true } },
          padding: { top: 5, right: 25, bottom: 5, left: 15 },
        },
        markers: { size: 5, strokeWidth: 2, strokeColors: "#000" },
        dataLabels: {
          enabled: true,
          formatter: (value) => Math.round(value),
          style: {
            fontFamily: "Montserrat",
            fontSize: "12px",
            fontWeight: 600,
            colors: ["#f85a3e"],
          },
          offsetY: -10,
          background: {
            enabled: true,
            foreColor: "#fff",
            padding: 4,
            borderRadius: 4,
            borderWidth: 1,
            borderColor: "#f85a3e",
            opacity: 0.9,
          },
        },
        colors: ["#f85a3e"],
        xaxis: {
          type: "numeric",
          min: 1,
          max: daysInMonth,
          tickAmount: daysInMonth - 1,
          title: {
            text: `Leave Distribution - ${monthNames[month]} ${year}`,
            style: {
              fontFamily: "Montserrat",
              fontWeight: 600,
              fontSize: "14px",
            },
          },
          labels: {
            formatter: (value) => Math.floor(value),
            style: { fontFamily: "Montserrat", fontSize: "12px" },
            rotate: -45,
            rotateAlways: true,
          },
          axisBorder: { show: true, color: "#000" },
          axisTicks: { show: true, color: "#000" },
        },
        yaxis: {
          show: false,
          min: 0,
          max: yAxisMax,
          tickAmount: tickAmount,
          labels: {
            formatter: (value) => Math.round(value),
            style: { fontFamily: "Montserrat", fontSize: "12px" },
          },
        },
        tooltip: {
          enabled: true,
          custom: function ({ series, seriesIndex, dataPointIndex }) {
            const value = series[seriesIndex][dataPointIndex];
            const day = dataPointIndex + 1;
            return `<div class="custom-tooltip" style="font-family: Montserrat; padding: 10px; background: rgba(255, 255, 255, 0.98); box-shadow: 0 4px 12px rgba(0,0,0,0.15); border-radius: 6px; border: 1px solid #f85a3e; min-width: 150px;">
              <div style="color: #000; font-weight: 600; font-size: 13px; margin-bottom: 5px;">${
                monthNames[month]
              } ${day}</div>
              <div style="display: flex; align-items: center; margin-top: 5px;">
                <div style="width: 8px; height: 8px; background: #f85a3e; border-radius: 50%; margin-right: 6px;"></div>
                <div style="color: #f85a3e; font-weight: 600;">${Math.round(
                  value
                )} leaves</div>
              </div>
            </div>`;
          },
        },
      },
    };
  }, [filteredMonthData]);

  // Memoized leave pattern data with optimized calculations
  const patternData = useMemo(() => {
    if (
      !filteredLeaveRosterData ||
      !Array.isArray(filteredLeaveRosterData) ||
      filteredLeaveRosterData.length === 0
    ) {
      return {
        data: {
          labels: [],
          datasets: [
            { data: [], backgroundColor: [], borderColor: [], borderWidth: 2 },
          ],
        },
        options: {
          plugins: {
            legend: { display: false },
            tooltip: { enabled: false },
            datalabels: { display: false },
            centerText: { display: false },
          },
        },
        plugins: [],
        isEmpty: true,
      };
    }

    const totals = { cl: 0, pl: 0, sl: 0, patl: 0, ml: 0, lwp: 0 };

    // Optimized loop for processing leave pattern data
    for (const item of filteredLeaveRosterData) {
      const leaveStart = new Date(item.LeaveStart);
      const leaveEnd = new Date(item.LeaveEnd);
      leaveStart.setHours(0, 0, 0, 0);
      leaveEnd.setHours(0, 0, 0, 0);

      let effectiveStart = leaveStart;
      let effectiveEnd = leaveEnd;
      if (filterDates.startDate && filterDates.endDate) {
        const filterStart = new Date(filterDates.startDate);
        const filterEnd = new Date(filterDates.endDate);
        filterStart.setHours(0, 0, 0, 0);
        filterEnd.setHours(0, 0, 0, 0);
        effectiveStart = leaveStart > filterStart ? leaveStart : filterStart;
        effectiveEnd = leaveEnd < filterEnd ? leaveEnd : filterEnd;
        if (effectiveStart > effectiveEnd) continue;
      }

      const days =
        Math.round((effectiveEnd - effectiveStart) / (1000 * 60 * 60 * 24)) + 1;
      if (days <= 0) continue;

      const code = item?.LeaveType?.toUpperCase();
      switch (code) {
        case "PL":
          totals.pl += 1;
          break;
        case "CL":
          totals.cl += 1;
          break;
        case "SL":
          totals.sl += 1;
          break;
        case "PATL":
        case "PATERNITY":
          totals.patl += 1;
          break;
        case "ML":
        case "MATERNITY":
          totals.ml += 1;
          break;
        case "LWP":
          totals.lwp += 1;
          break;
        default:
          break;
      }
    }

    const leaveTypes = ["CL", "PL", "SL", "PATL", "ML", "LWP"];
    const seriesData = [
      totals.cl,
      totals.pl,
      totals.sl,
      totals.patl,
      totals.ml,
      totals.lwp,
    ];
    const totalLeaves = seriesData.reduce((a, b) => a + b, 0);
    const isEmptyData = seriesData.every((value) => value === 0);

    const data = {
      labels: leaveTypes,
      datasets: [
        {
          data: seriesData,
          backgroundColor: [
            "#1E88E5",
            "#43A047",
            "#E53935",
            "#FDD835",
            "#8E24AA",
            "#FB8C00",
          ],
          borderColor: ["#fff"],
          borderWidth: 2,
        },
      ],
    };

    const options = {
      plugins: {
        legend: {
          display: true,
          position: "bottom",
          labels: {
            font: { family: "Montserrat", size: 12, weight: 600 },
            color: "#333",
            padding: 20,
            usePointStyle: true,
            pointStyle: "circle",
          },
        },
        tooltip: {
          enabled: true,
          callbacks: {
            label: (context) =>
              `${context.label}: ${Math.round(context.parsed)} leaves`,
          },
          backgroundColor: "rgba(255, 255, 255, 0.98)",
          titleFont: { family: "Montserrat", size: 13, weight: 600 },
          bodyFont: { family: "Montserrat", size: 12, weight: 600 },
          titleColor: "#000",
          bodyColor: "#f85a3e",
          borderColor: "#f85a3e",
          borderWidth: 1,
          cornerRadius: 6,
          padding: 10,
        },
        datalabels: {
          display: (context) => context.dataset.data[context.dataIndex] > 0,
          formatter: (value, context) =>
            value > 0
              ? `${context.chart.data.labels[context.dataIndex]}: ${Math.round(
                  value
                )}`
              : "",
          font: { family: "Montserrat", size: 12, weight: 600 },
          color: "#000",
          backgroundColor: "rgba(255, 255, 255, 0.7)",
          borderRadius: 4,
          padding: 4,
        },
        centerText: {
          display: totalLeaves > 0,
          text: `Total Leaves: ${Math.round(totalLeaves)}`,
          font: { family: "Montserrat", size: 14, weight: 600 },
          color: "#333",
        },
      },
      cutout: "0%",
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        animateScale: true,
        animateRotate: true,
        duration: 500,
        easing: "easeInOutQuad",
      },
    };

    const centerTextPlugin = {
      id: "centerText",
      beforeDraw(chart) {
        const { ctx, chartArea, config } = chart;
        const pluginOptions = config.options.plugins.centerText;
        if (!pluginOptions.display) return;
        ctx.save();
        const xCenter = (chartArea.left + chartArea.right) / 2;
        const yCenter = (chartArea.top + chartArea.bottom) / 2;
        ctx.font = `${pluginOptions.font.weight} ${pluginOptions.font.size}px ${pluginOptions.font.family}`;
        ctx.fillStyle = pluginOptions.color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pluginOptions.text, xCenter, yCenter);
        ctx.restore();
      },
    };

    return { data, options, plugins: [centerTextPlugin], isEmpty: isEmptyData };
  }, [filteredLeaveRosterData, filterDates]);

  // Optimized filter handler
  const handleFilterChange = useCallback(
    (newFilters) => {
      if (
        !Array.isArray(leaveDistributionData) ||
        leaveDistributionData.length === 0
      ) {
        setFilteredData([]);
        setFilteredMonthData([]);
        setFilteredLeaveBalanceData([]);
        setFilteredLeaveRosterData([]);
        return;
      }

      // Use setTimeout to prevent UI blocking during filtering
      setTimeout(() => {
        const filtered = leaveDistributionData.filter((item) => {
          if (newFilters.crewId && item?.CrewID !== newFilters.crewId)
            return false;
          if (
            newFilters.rank.length > 0 &&
            !newFilters.rank.includes(item?.Rank)
          )
            return false;
          if (
            newFilters.base.length > 0 &&
            !newFilters.base.includes(item?.Base)
          )
            return false;
          if (
            newFilters.fleet.length > 0 &&
            !newFilters.fleet.includes(item?.FleetType)
          )
            return false;
          if (
            newFilters.crewType.length > 0 &&
            !newFilters.crewType.includes(item?.CrewType)
          )
            return false;
          if (newFilters.fromDate && newFilters.toDate) {
            const leaveDate = new Date(item?.LeaveDate);
            const fromDate = new Date(newFilters.fromDate);
            const toDate = new Date(newFilters.toDate);
            leaveDate.setHours(0, 0, 0, 0);
            fromDate.setHours(0, 0, 0, 0);
            toDate.setHours(0, 0, 0, 0);
            if (leaveDate < fromDate || leaveDate > toDate) return false;
          }
          return true;
        });

        const filteredLeaveRoster = leaveRoster.filter((item) => {
          if (newFilters.crewId && item?.ID !== newFilters.crewId) return false;
          if (
            newFilters.rank.length > 0 &&
            !newFilters.rank.includes(item?.Rank)
          )
            return false;
          if (
            newFilters.base.length > 0 &&
            !newFilters.base.includes(item?.Base)
          )
            return false;
          if (
            newFilters.fleet.length > 0 &&
            !newFilters.fleet.includes(item?.FleetType)
          )
            return false;
          if (
            newFilters.crewType.length > 0 &&
            !newFilters.crewType.includes(item?.CrewType)
          )
            return false;

          if (newFilters.fromDate && newFilters.toDate) {
            const startDate = new Date(item?.LeaveStart);
            const endDate = new Date(item?.LeaveEnd);
            const fromDate = new Date(newFilters.fromDate);
            const toDate = new Date(newFilters.toDate);
            startDate.setHours(0, 0, 0, 0);
            endDate.setHours(0, 0, 0, 0);
            fromDate.setHours(0, 0, 0, 0);
            toDate.setHours(0, 0, 0, 0);
            return startDate <= toDate && endDate >= fromDate;
          }
          return true;
        });

        const filteredLeaveBalance = leaveBalance.filter((item) => {
          if (newFilters.crewId && item?.CrewID !== newFilters.crewId)
            return false;
          if (
            newFilters.rank.length > 0 &&
            !newFilters.rank.includes(item?.Rank)
          )
            return false;
          if (
            newFilters.base.length > 0 &&
            !newFilters.base.includes(item?.Base)
          )
            return false;
          if (
            newFilters.fleet.length > 0 &&
            !newFilters.fleet.includes(item?.FleetType)
          )
            return false;
          if (
            newFilters.crewType.length > 0 &&
            !newFilters.crewType.includes(item?.CrewType)
          )
            return false;
          return true;
        });

        const filteredMonth = leaveDistributionData.filter((item) => {
          const leaveDate = new Date(item?.LeaveDate);
          const today = new Date();
          const currentMonth = today.getMonth();
          const currentYear = today.getFullYear();
          if (
            leaveDate.getMonth() !== currentMonth ||
            leaveDate.getFullYear() !== currentYear
          )
            return false;
          if (newFilters.crewId && item?.CrewID !== newFilters.crewId)
            return false;
          if (
            newFilters.rank.length > 0 &&
            !newFilters.rank.includes(item?.Rank)
          )
            return false;
          if (
            newFilters.base.length > 0 &&
            !newFilters.base.includes(item?.Base)
          )
            return false;
          if (
            newFilters.fleet.length > 0 &&
            !newFilters.fleet.includes(item?.FleetType)
          )
            return false;
          if (
            newFilters.crewType.length > 0 &&
            !newFilters.crewType.includes(item?.CrewType)
          )
            return false;
          return true;
        });

        setFilterDates({
          startDate: newFilters.fromDate || null,
          endDate: newFilters.toDate || null,
        });
        setFilteredData(filtered);
        setFilteredLeaveBalanceData(filteredLeaveBalance);
        setFilteredMonthData(filteredMonth);
        setFilteredLeaveRosterData(filteredLeaveRoster);
      }, 0);
    },
    [leaveDistributionData, leaveRoster, leaveBalance]
  );

  // Stat click handler
  const handleStatClick = useCallback(
    (statType) => {
      if (!filteredLeaveRosterData) return;

      let data = [];
      let title = "";
      const startDate = new Date(filterDates.startDate);
      const endDate = new Date(filterDates.endDate);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);

      const leaveTypeMap = {
        ML: { type: "Maternity", title: "Maternity Leave (ML)" },
        CL: { type: "CL", title: "Casual Leave (CL)" },
        SL: { type: "SL", title: "Sick Leave (SL)" },
        PL: { type: "PL", title: "Privilege Leave (PL)" },
        PATL: { type: "Paternity", title: "Paternity Leave (PATL)" },
        LWP: { type: "LWP", title: "Leave Without Pay (LWP)" },
      };

      const leaveTypeInfo = leaveTypeMap[statType];
      if (!leaveTypeInfo) return;

      data = filteredLeaveRosterData
        .filter((item) => item.LeaveType === leaveTypeInfo.type)
        .filter((item) => {
          const leaveStart = new Date(item.LeaveStart);
          const leaveEnd = new Date(item.LeaveEnd);
          leaveStart.setHours(0, 0, 0, 0);
          leaveEnd.setHours(0, 0, 0, 0);

          if (filterDates.startDate && filterDates.endDate) {
            const fromDate = new Date(filterDates.startDate);
            const toDate = new Date(filterDates.endDate);
            fromDate.setHours(0, 0, 0, 0);
            toDate.setHours(0, 0, 0, 0);
            return leaveStart <= toDate && leaveEnd >= fromDate;
          }
          return true;
        });

      title = leaveTypeInfo.title;

      setPopupData(data);
      setPopupTitle(title);
      setPopupOpen(true);
    },
    [filteredLeaveRosterData, filterDates]
  );

  const popupColumns = [
    { field: "ID", headerName: "Crew ID", flex: 0.7 },
    { field: "Name", headerName: "Name", flex: 1.6 },
    { field: "Base", headerName: "Base", flex: 0.6 },
    { field: "Rank", headerName: "Rank", flex: 0.6 },
    { field: "FleetType", headerName: "Fleet Type", flex: 1 },
    { field: "CrewType", headerName: "Crew Type", flex: 1 },
    { field: "CrewStatus", headerName: "Crew Status", flex: 1 },
    { field: "LeaveType", headerName: "Leave Type", flex: 1 },
    { field: "LeaveCode", headerName: "Leave Code", flex: 1 },
    { field: "DutyDesc", headerName: "Duty Description", flex: 1.6 },
    { field: "LeaveStart", headerName: "Leave Start", flex: 1 },
    { field: "LeaveEnd", headerName: "Leave End", flex: 1 },
    { field: "LeaveCount", headerName: "Leave Count", flex: 1 },
  ];

  // Enhanced Chart Skeleton
  const ChartSkeleton = ({ height, isDoughnut = false }) => (
    <Box sx={{ width: "100%", p: 2 }}>
      <Skeleton variant="text" width="200px" height={32} sx={{ mb: 2 }} />
      {isDoughnut ? (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <Skeleton
            variant="circular"
            width={height * 0.6}
            height={height * 0.6}
          />
        </Box>
      ) : (
        <Box>
          <Skeleton
            variant="rectangular"
            width="100%"
            height={height * 0.8}
            sx={{ borderRadius: 2, mb: 1 }}
          />
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} variant="text" width="10%" height={20} />
            ))}
          </Box>
          <Box sx={{ position: "absolute", left: 10, top: height * 0.2 }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton
                key={i}
                variant="text"
                width={50}
                height={20}
                sx={{ mb: 2 }}
              />
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );

  // Table Skeleton
  const TableSkeleton = ({ columnCount = 8, rowCount = 5 }) => (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Skeleton variant="text" width="200px" height={32} />
        <Skeleton
          variant="rectangular"
          width="100px"
          height={36}
          sx={{ borderRadius: 1 }}
        />
      </Box>
      <Box>
        <Box sx={{ display: "flex", mb: 1 }}>
          {Array.from({ length: columnCount }).map((_, i) => (
            <Skeleton
              key={i}
              variant="rectangular"
              width={`${100 / columnCount}%`}
              height={40}
              sx={{ mx: 0.5, borderRadius: 1 }}
            />
          ))}
        </Box>
        {Array.from({ length: rowCount }).map((_, i) => (
          <Box key={i} sx={{ display: "flex", mb: 0.5 }}>
            {Array.from({ length: columnCount }).map((_, j) => (
              <Skeleton
                key={j}
                variant="rectangular"
                width={`${100 / columnCount}%`}
                height={40}
                sx={{ mx: 0.5, borderRadius: 1 }}
              />
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );

  // Stat Card Skeleton
  const StatCardSkeleton = () => (
    <Paper
      sx={{
        p: 2,
        bgcolor: "rgba(255, 255, 255, 0.8)",
        borderRadius: 2,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <Skeleton variant="text" width="80%" height={28} sx={{ mb: 1 }} />
      <Skeleton variant="text" width="60%" height={40} />
    </Paper>
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar
        name="Leave Balance Tracker"
        loadDate={LeaveDashboardLastUpdate}
      />
      <Box
        sx={{
          display: "flex",
          justifyContent: "end",
          alignItems: "center",
          backgroundColor: "#f5f5f5",
          paddingTop: 0.5,
        }}
      >
        <Typography
          variant="body"
          sx={{
            color: "#f57447",
            marginRight: 2,
            fontFamily: "Montserrat",
            textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
          }}
        >
          Updated At :{" "}
        </Typography>
        <Typography
          variant="body"
          sx={{
            color: "#f57447",
            fontFamily: "Montserrat",
            marginRight: 2,
            textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
          }}
        >
          {LeaveDashboardLastUpdate || "N/A"}
        </Typography>
      </Box>
      <Container
        maxWidth="xxl"
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#f5f5f5",
          paddingTop: 3,
          paddingBottom: 3,
        }}
      >
        <Grid container spacing={3} justifyContent="center">
          {/* Filters Section */}
          <Grid size={{ xs: 12 }}>
            <LeaveBalanceFilter
              onFilterChange={handleFilterChange}
              leaveDistributionData={leaveDistributionData}
            />
          </Grid>

          {/* Statistics Cards */}
          <Grid size={{ xs: 12 }}>
            <Grid container spacing={2}>
              {isLoading || !filteredData
                ? Array.from({ length: 8 }).map((_, index) => (
                    <Grid size={{ xs: 12, sm: 6, md: 3, lg: 1.5 }} key={index}>
                      <StatCardSkeleton />
                    </Grid>
                  ))
                : [
                    {
                      title: "Crew on Leave",
                      bgcolor: "rgba(232, 245, 233, 0.8)",
                      color: "#1b5e20",
                      data: `${summaryStats.uniqueCrewOnLeave} / ${summaryStats.crewPercentage}%`,
                      days: summaryStats.uniqueCrewOnLeave,
                    },
                    {
                      title: "-VE Balance HC",
                      bgcolor: "rgba(255, 243, 224, 0.8)",
                      color: "#e65100",
                      data: summaryStats.negativeHeadCount,
                    },
                    {
                      title: "PL",
                      bgcolor: "rgba(250, 98, 9, 0.1)",
                      color: "#e65100",
                      data: `${summaryStats.pl} / ${
                        summaryStats.totalCrew > 0
                          ? (
                              (summaryStats.pl / summaryStats.totalCrew) *
                              100
                            ).toFixed(2)
                          : 0
                      }%`,
                      days: summaryStats.plDays,
                      onClick: () => handleStatClick("PL"),
                    },
                    {
                      title: "CL",
                      bgcolor: "rgba(0, 193, 212, 0.1)",
                      color: "#006064",
                      data: `${summaryStats.cl} / ${
                        summaryStats.totalCrew > 0
                          ? (
                              (summaryStats.cl / summaryStats.totalCrew) *
                              100
                            ).toFixed(2)
                          : 0
                      }%`,
                      days: summaryStats.clDays,
                      onClick: () => handleStatClick("CL"),
                    },
                    {
                      title: "SICK",
                      bgcolor: "rgba(0, 95, 170, 0.1)",
                      color: "#003c8f",
                      data: `${summaryStats.sl} / ${
                        summaryStats.totalCrew > 0
                          ? (
                              (summaryStats.sl / summaryStats.totalCrew) *
                              100
                            ).toFixed(2)
                          : 0
                      }%`,
                      days: summaryStats.slDays,
                      onClick: () => handleStatClick("SL"),
                    },
                    {
                      title: "PATL",
                      bgcolor: "rgba(142, 36, 170, 0.1)",
                      color: "#4a148c",
                      data: `${summaryStats.patl} / ${
                        summaryStats.totalCrew > 0
                          ? (
                              (summaryStats.patl / summaryStats.totalCrew) *
                              100
                            ).toFixed(2)
                          : 0
                      }%`,
                      days: summaryStats.patlDays,
                      onClick: () => handleStatClick("PATL"),
                    },
                    {
                      title: "ML",
                      bgcolor: "rgba(29, 131, 72, 0.1)",
                      color: "#1b5e20",
                      data: `${summaryStats.ml} / ${
                        summaryStats.totalCrew > 0
                          ? (
                              (summaryStats.ml / summaryStats.totalCrew) *
                              100
                            ).toFixed(2)
                          : 0
                      }%`,
                      days: summaryStats.mlDays,
                      onClick: () => handleStatClick("ML"),
                    },
                    {
                      title: "LWP",
                      bgcolor: "rgba(211, 84, 0, 0.1)",
                      color: "#bf360c",
                      data: `${summaryStats.lwp} / ${
                        summaryStats.totalCrew > 0
                          ? (
                              (summaryStats.lwp / summaryStats.totalCrew) *
                              100
                            ).toFixed(2)
                          : 0
                      }%`,
                      days: summaryStats.lwpDays,
                      onClick: () => handleStatClick("LWP"),
                    },
                  ].map((card, index) => (
                    <Grid size={{ xs: 12, sm: 6, md: 3, lg: 1.5 }} key={index}>
                      <Paper
                        sx={{
                          p: 2,
                          bgcolor: card.bgcolor,
                          borderRadius: 2,
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          cursor: card.onClick ? "pointer" : "default",
                          transition: "transform 0.2s, box-shadow 0.2s",
                          "&:hover": {
                            transform: "translateY(-4px)",
                            boxShadow: "0 6px 12px rgba(0,0,0,0.1)",
                          },
                        }}
                        onClick={card.onClick}
                      >
                        <Typography
                          variant="h6"
                          sx={{
                            fontFamily: "Montserrat",
                            fontSize: {
                              xs: "1rem",
                              sm: "1.1rem",
                              md: "1.2rem",
                            },
                            color: card.color,
                            borderBottom: `2px solid ${card.color}`,
                            textAlign: "center",
                            mb: 1,
                          }}
                        >
                          {card.title}
                        </Typography>
                        {card.days !== undefined ? (
                          <>
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                mb: 0.5,
                              }}
                            >
                              <Typography
                                variant="body2"
                                sx={{
                                  fontFamily: "Montserrat",
                                  color: card.color,
                                  fontSize: {
                                    xs: "0.8rem",
                                    sm: "0.9rem",
                                    md: "1rem",
                                  },
                                }}
                              >
                                Total Crew
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontFamily: "Montserrat",
                                  color: card.color,
                                  fontSize: {
                                    xs: "0.8rem",
                                    sm: "0.9rem",
                                    md: "1rem",
                                  },
                                }}
                              >
                                Days
                              </Typography>
                            </Box>
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                              }}
                            >
                              <Typography
                                variant="body2"
                                sx={{
                                  fontFamily: "Montserrat",
                                  color: card.color,
                                  fontSize: {
                                    xs: "0.8rem",
                                    sm: "0.9rem",
                                    md: "1rem",
                                  },
                                }}
                              >
                                {card.data}
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontFamily: "Montserrat",
                                  color: card.color,
                                  fontSize: {
                                    xs: "0.8rem",
                                    sm: "0.9rem",
                                    md: "1rem",
                                  },
                                }}
                              >
                                {card.days}
                              </Typography>
                            </Box>
                          </>
                        ) : (
                          <Typography
                            variant="h4"
                            sx={{
                              color: card.color,
                              fontFamily: "Montserrat",
                              fontSize: {
                                xs: "1.5rem",
                                sm: "1.8rem",
                                md: "2rem",
                              },
                              textAlign: "center",
                            }}
                          >
                            {card.data}
                          </Typography>
                        )}
                      </Paper>
                    </Grid>
                  ))}
            </Grid>
          </Grid>

          {/* Monthly Chart */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                backgroundColor: "white",
                background:
                  "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                transition: "transform 0.3s, box-shadow 0.3s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
                },
              }}
            >
              {isLoading || !filteredMonthData ? (
                <ChartSkeleton height={380} />
              ) : (
                <>
                  <Typography
                    variant="h6"
                    sx={{ mb: 2, fontFamily: "Montserrat", fontWeight: "bold" }}
                  >
                    Monthly Leave Distribution
                  </Typography>
                  <Box
                    sx={{
                      flex: 1,
                      position: "relative",
                      width: "100%",
                      "& .apexcharts-canvas": { width: "100% !important" },
                      "& .custom-tooltip": {
                        backgroundColor: "white",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                        borderRadius: "4px",
                        padding: "8px",
                        fontFamily: "Montserrat",
                      },
                    }}
                  >
                    <ReactApexChart
                      options={monthlyData.options}
                      series={monthlyData.series}
                      type="area"
                      height={380}
                      width="100%"
                    />
                  </Box>
                </>
              )}
            </Paper>
          </Grid>

          {/* Leave Pattern Chart */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                background:
                  "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                transition: "transform 0.3s, box-shadow 0.3s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
                },
              }}
            >
              {isLoading || !filteredData ? (
                <ChartSkeleton height={380} isDoughnut={true} />
              ) : patternData.isEmpty ? (
                <Box
                  sx={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 380,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat",
                      color: "#333",
                      textAlign: "center",
                    }}
                  >
                    No leave data available
                  </Typography>
                </Box>
              ) : (
                <>
                  <Typography
                    variant="h6"
                    sx={{ mb: 2, fontFamily: "Montserrat", fontWeight: "bold" }}
                  >
                    Leave Pattern
                  </Typography>
                  <Box
                    sx={{
                      flex: 1,
                      position: "relative",
                      minHeight: 380,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Doughnut
                      data={patternData.data}
                      options={patternData.options}
                      height={380}
                      width={380}
                      plugins={patternData.plugins}
                    />
                  </Box>
                </>
              )}
            </Paper>
          </Grid>

          {/* Tables Section */}
          <Grid size={{ xs: 12 }}>
            <Paper
              sx={{
                borderRadius: 2,
                background:
                  "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                transition: "transform 0.3s, box-shadow 0.3s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
                },
              }}
            >
              {isLoading || !filteredLeaveBalanceData ? (
                <TableSkeleton title="Leave Balance" columnCount={10} />
              ) : (
                <LeaveBalanceTable
                  data={filteredLeaveBalanceData}
                  isLoading={isLoading}
                />
              )}
            </Paper>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Paper
              sx={{
                borderRadius: 2,
                background:
                  "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                transition: "transform 0.3s, box-shadow 0.3s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
                },
              }}
            >
              {isLoading || !patlData ? (
                <TableSkeleton title="Paternity Leave" columnCount={8} />
              ) : (
                <PaternityLeaveTable
                  data={patlData}
                  isLoading={isLoading}
                  adminDashboards={adminDashboards}
                />
              )}
            </Paper>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Paper
              sx={{
                borderRadius: 2,
                background:
                  "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                transition: "transform 0.3s, box-shadow 0.3s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
                },
              }}
            >
              {isLoading || !leaveRoster ? (
                <TableSkeleton title="Leave Roster" columnCount={12} />
              ) : (
                <LeaveRosterTable data={leaveRoster} isLoading={isLoading} />
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Popup Dialog */}
      <Dialog
        open={popupOpen}
        onClose={() => setPopupOpen(false)}
        maxWidth="xxl"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: "Montserrat",
            fontWeight: "bold",
            textAlign: "center",
            bgcolor: "#ff6322",
            color: "white",
            py: 1.5,
            borderRadius: "8px 8px 0 0",
          }}
        >
          {popupTitle}
        </DialogTitle>
        <DialogContent>
          <Box flex={1} display="flex" justifyContent="flex-end" mb={2}>
            <ExportToExcel
              apiData={popupData}
              columnDefs={popupColumns}
              fileName={`StatMach_ : ${popupTitle} Report_${currentDate}`}
            />
          </Box>
          <Box sx={{ height: 600, width: "100%" }}>
            <DataGrid
              rows={popupData}
              columns={popupColumns}
              getRowId={(row) => row.ID}
              disableRowSelectionOnClick
              sx={{
                "& .MuiDataGrid-row": {
                  "&:nth-of-type(odd)": {
                    backgroundColor: "rgba(255, 224, 224, 0.8)",
                    fontFamily: "Montserrat",
                  },
                  "&:nth-of-type(even)": {
                    backgroundColor: "rgba(224, 255, 255, 0.8)",
                    fontFamily: "Montserrat",
                    transition: "background-color 0.8s ease",
                  },
                  "&:hover": {
                    backgroundColor: "rgba(255, 90, 62, 0.1)",
                  },
                },
                "& .MuiDataGrid-columnHeader": {
                  fontWeight: "bold",
                  fontFamily: "Montserrat",
                  backgroundColor: "#ff6322",
                  color: "white",
                  fontSize: "1em",
                },
                "& .MuiDataGrid-virtualScroller": {
                  scrollbarWidth: "thin",
                  "&::-webkit-scrollbar": {
                    width: "8px",
                    height: "8px",
                  },
                  "&::-webkit-scrollbar-track": {
                    background: "#f1f1f1",
                    borderRadius: "8px",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    background: "#ff6322",
                    borderRadius: "8px",
                  },
                  "&::-webkit-scrollbar-thumb:hover": {
                    background: "#e65100",
                  },
                },
              }}
            />
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default LeaveBalanceTracker;
