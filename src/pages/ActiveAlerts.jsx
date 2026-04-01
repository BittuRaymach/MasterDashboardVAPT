import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { Box, Typography, Grid, Container, Snackbar, Alert, Pagination } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchActiveAlert } from '../app/features/ActiveAlert/ActiveAlertSlice';
import * as XLSX from 'xlsx-js-style';
import ActiveAlertFilter from '../components/ActiveAlerts/ActiveAlertFilter';
import AlertCard from '../components/ActiveAlerts/AlertCard';
import FlightCard from '../components/ActiveAlerts/FlightCard';
import CrewCard from '../components/ActiveAlerts/CrewCard';
import AlertDetailsModal from '../components/ActiveAlerts/AlertDetailsModal';
import Navbar from '../components/Navbar';
import LoaderComponent from '../components/Loader/LoaderComponent';
import { useAuth } from '../Context/AuthUtils';

const categoryColors = {
  FDTL: { bg: '#E6DEFD', border: '#A68DFF' },
  'Doc/Qual': { bg: '#FAD9D7', border: '#EF9A9A' },
  Training: { bg: '#D3EAFD', border: '#90CAF9' },
  Buffer: { bg: '#D9F9D9', border: '#A5D6A7' },
  Others: { bg: '#FFEECF', border: '#FFD54F' },
};
const categoryOrder = ['FDTL', 'Doc/Qual', 'Training', 'Buffer', 'Others'];
const ActiveAlerts = () => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [showNoData, setShowNoData] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const progressTimer = useRef(null);
  const refreshTimer = useRef(null);
  const [selectedCategoriesMap, setSelectedCategoriesMap] = useState({});
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [timeZone, setTimeZone] = useState('UTC');
  const [lastRefreshTime, setLastRefreshTime] = useState(Date.now());
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [loaderMessage, setLoaderMessage] = useState('Loading Active Alerts...');

  const dispatch = useDispatch();
  const { data, status } = useSelector((state) => state.activeAlerts);

  const { loadDate } = useAuth();

  // Extract FD Dashboard last updated date
  const ActiveAlertsLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === 'ActiveAlertsDashboard')?.lastupdated
    : undefined;

  const pageSize = 27;
  const fixedRows = 3;
  const fixedCols = 9;

  const startProgressTimer = useCallback(() => {
    if (progressTimer.current) {
      clearInterval(progressTimer.current);
    }
    setProgress(0);
    setLoaderMessage('Loading Active Alerts...');
    progressTimer.current = setInterval(() => {
      setProgress((prevProgress) => {
        if (prevProgress >= 90) {
          return prevProgress;
        }
        return prevProgress + 1;
      });
    }, 50);
  }, []);

  const handleRefresh = useCallback(
    (isAutoRefresh = false) => {
      if (!isAutoRefresh) {
        setLoading(true);
        setShowNoData(false);
        startProgressTimer();
      }
      setLastRefreshTime(Date.now());
      dispatch(fetchActiveAlert());
    },
    [dispatch, startProgressTimer],
  );

  // Handle page visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPageVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Check if we need to refresh when page becomes visible
  useEffect(() => {
    if (isPageVisible) {
      const now = Date.now();
      const timeSinceLastRefresh = now - lastRefreshTime;

      // If it's been more than 2 minutes since last refresh, refresh the data
      if (timeSinceLastRefresh > 120000) {
        handleRefresh(true);
      }
    }
  }, [isPageVisible, lastRefreshTime, handleRefresh]);

  useEffect(() => {
    setLoading(true);
    setShowNoData(false);
    startProgressTimer();
    dispatch(fetchActiveAlert());

    refreshTimer.current = setInterval(() => {
      handleRefresh(true);
    }, 120000);

    return () => {
      if (progressTimer.current) {
        clearInterval(progressTimer.current);
      }
      if (refreshTimer.current) {
        clearInterval(refreshTimer.current);
      }
    };
  }, [dispatch, handleRefresh, startProgressTimer]);

  useEffect(() => {
    if (status === 'succeeded' && data !== null && data !== undefined) {
      // Only set progress to 100% when we have data and are ready to display
      if (data.length > 0) {
        setLoaderMessage('Preparing dashboard...');
        setProgress(100);

        if (progressTimer.current) {
          clearInterval(progressTimer.current);
        }

        setTimeout(() => {
          setAllAlerts(data);
          setLoading(false);
          setShowNoData(false);
          setIsInitialLoad(false);
          setLastRefreshTime(Date.now());

          if (!isInitialLoad) {
            setSnackbarOpen(true);
          }
        }, 500); // Short delay to show 100% before removing loader
      } else {
        // No data case
        setLoaderMessage('No alerts found');
        setProgress(100);

        if (progressTimer.current) {
          clearInterval(progressTimer.current);
        }

        setTimeout(() => {
          setLoading(false);
          setShowNoData(true);
          setIsInitialLoad(false);
        }, 500);
      }
    } else if (status === 'failed') {
      setLoaderMessage('Failed to load data');
      setProgress(100);

      if (progressTimer.current) {
        clearInterval(progressTimer.current);
      }

      setTimeout(() => {
        setLoading(false);
        setShowNoData(true);
        setIsInitialLoad(false);
      }, 500);
    }
  }, [status, data, isInitialLoad]);

  const [allAlerts, setAllAlerts] = useState([]);
  const [filters, setFilters] = useState({
    crewType: [],
    rank: [],
    base: [],
    fleet: [],
    crewStatus: [],
    crewId: null,
    function: [],
    date: [],
  });
  const [selectedAlert, setSelectedAlert] = useState(null);

  // Reset page when selectedCategory changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory]);

  // Memoize the filter application to avoid recalculating on every render
  const filteredAlerts = useMemo(() => {
    if (!allAlerts.length) return [];

    // Precompute date conversions for filter dates
    const formattedFilterDates = filters.date.map((d) => {
      const [day, month, year] = d.split(' ');
      const monthIndex = new Date(Date.parse(`${month} 1, 2000`)).getMonth() + 1;
      const formattedMonth = String(monthIndex).padStart(2, '0');
      return `20${year}-${formattedMonth}-${String(day).padStart(2, '0')}`;
    });

    // Determine which date field to use based on timezone
    const dateField = timeZone === 'UTC' ? 'StartDate' : 'StartDateIst';

    return allAlerts.filter((alert) => {
      const crewId = alert.StaffNo || alert.FlightNo || alert.StaffOrFlight;
      const crewType = alert.AlertGroup;
      const rank = alert.Rank;
      const base = alert.Base;
      const fleet = alert.Fleet;
      const crewStatus = alert.AlertCategory;
      const functionCode = alert.FunctionCode;
      const date = alert[dateField] ? alert[dateField].split(' ')[0] : null;

      if (filters.crewId && crewId !== filters.crewId) return false;
      if (filters.crewType.length && !filters.crewType.includes(crewType)) return false;
      if (filters.rank.length && !filters.rank.includes(rank)) return false;
      if (filters.base.length && !filters.base.includes(base)) return false;
      if (filters.fleet.length && !filters.fleet.includes(fleet)) return false;
      if (filters.crewStatus.length && !filters.crewStatus.includes(crewStatus)) return false;
      if (filters.function.length && !filters.function.includes(functionCode)) return false;
      if (filters.date.length && !formattedFilterDates.includes(date)) return false;
      return true;
    });
  }, [allAlerts, filters, timeZone]);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // Memoize the card data generation
  const cardsData = useMemo(() => {
    if (!filteredAlerts.length) return [];

    const grouped = {};
    const rawDataMap = {};

    filteredAlerts.forEach((alert) => {
      const category = alert.DashboardBucket;
      if (!grouped[category]) {
        grouped[category] = {
          totalAlert: 0,
          StaffNo: new Set(),
          flightNo: new Set(),
          alertCategory: new Set(),
        };
        rawDataMap[category] = [];
      }
      grouped[category].totalAlert += 1;
      if (alert.StaffNo) grouped[category].StaffNo.add(alert.StaffNo);
      if (alert.FlightNo) grouped[category].flightNo.add(alert.FlightNo);
      if (alert.AlertCategory) grouped[category].alertCategory.add(alert.AlertCategory);
      rawDataMap[category].push(alert);
    });

    return categoryOrder.map((key) => {
      const value = grouped[key] || {
        totalAlert: 0,
        StaffNo: new Set(),
        flightNo: new Set(),
        alertCategory: new Set(),
      };
      return {
        title: key,
        totalAlert: value.totalAlert,
        crewCount: value.StaffNo.size,
        flightCount: value.flightNo.size,
        alertCategory: value.alertCategory,
        ...categoryColors[key],
      };
    });
  }, [filteredAlerts]);

  const handleExportAllFilteredData = useCallback(() => {
    if (!filteredAlerts.length) return;

    const columns = [
      'Name',
      'Rank',
      'Base',
      'Fleet',
      'Alert',
      'AlertCategory',
      'DashboardBucket',
      'FlightNo',
      'StartDate',
      'StartDateIst',
      'AlertGroup',
      'StaffNo',
      'FunctionCode',
    ];

    // Sort alerts by category order, then by date, then by StaffNo/FlightNo
    const sortedAlerts = [...filteredAlerts].sort((a, b) => {
      // First sort by category order
      const aIndex = categoryOrder.indexOf(a.DashboardBucket);
      const bIndex = categoryOrder.indexOf(b.DashboardBucket);
      if (aIndex !== bIndex) return aIndex - bIndex;

      // Then sort by date
      const dateField = timeZone === 'UTC' ? 'StartDate' : 'StartDateIst';
      const dateA = a[dateField] ? new Date(a[dateField]) : new Date(0);
      const dateB = b[dateField] ? new Date(b[dateField]) : new Date(0);
      if (dateA.getTime() !== dateB.getTime()) return dateA - dateB;

      // Finally sort by StaffNo or FlightNo
      if (a.AlertGroup === 'Flight' && b.AlertGroup === 'Flight') {
        return (a.FlightNo || '').localeCompare(b.FlightNo || '');
      } else if (a.AlertGroup !== 'Flight' && b.AlertGroup !== 'Flight') {
        return (a.StaffNo || '').localeCompare(b.StaffNo || '');
      }
      return a.AlertGroup !== 'Flight' ? -1 : 1;
    });

    // Create export data with proper column headers
    const exportData = sortedAlerts.map((alert) => {
      const newRow = {};
      columns.forEach((col) => {
        // Use "-" instead of "0" for empty values
        newRow[col] =
          alert[col] !== undefined && alert[col] !== null && alert[col] !== '' ? alert[col] : '-';
      });
      return newRow;
    });

    try {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([]);

      // Define column headers
      const headers = columns.map((col) => col);

      // Calculate max width for each column based on content
      const wscols = headers.map((header) => {
        const maxContentLength = Math.max(
          header.length,
          ...exportData.map((row) => String(row[header] || '-').length),
        );
        // Calculate width with padding, minimum 10 characters, max 50
        return { wch: Math.min(Math.max(10, maxContentLength + 4), 50) };
      });
      ws['!cols'] = wscols;

      // Add column headers at the top (row 1)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: 'A1' });

      // Add data starting from row 2
      const dataRows = exportData.map((row) => headers.map((header) => row[header] || '-'));
      XLSX.utils.sheet_add_aoa(ws, dataRows, { origin: 'A2' });

      // Define row heights
      ws['!rows'] = [
        { hpt: 25 }, // Column header row height
      ];

      // Style column headers (row 1)
      const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:L' + (dataRows.length + 1));
      for (let c = 0; c <= range.e.c; c++) {
        const cellAddress = XLSX.utils.encode_cell({ r: 0, c });
        const cell = ws[cellAddress] || { t: 's', v: headers[c] || '' };
        ws[cellAddress] = cell;
        cell.s = {
          fill: { patternType: 'solid', fgColor: { rgb: 'FF7B57' } },
          font: {
            name: 'Aptos Narrow',
            sz: 10,
            bold: true,
            color: { rgb: 'FFFFFF' },
          },
          alignment: { horizontal: 'center', vertical: 'center' },
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } },
          },
        };
      }

      // Style data rows with category-specific colors
      for (let r = 1; r <= range.e.r; r++) {
        // Find the DashboardBucket for this row
        const bucketColIndex = columns.indexOf('DashboardBucket');
        const bucketCellAddress = XLSX.utils.encode_cell({
          r: r,
          c: bucketColIndex,
        });
        const dashboardBucket = ws[bucketCellAddress] ? ws[bucketCellAddress].v : 'Others';
        const categoryColor = categoryColors[dashboardBucket] || categoryColors['Others'];

        for (let c = 0; c <= range.e.c; c++) {
          const cellAddress = XLSX.utils.encode_cell({ r, c });
          const cell = ws[cellAddress] || { t: 's', v: '' };
          ws[cellAddress] = cell;
          cell.s = {
            fill: {
              patternType: 'solid',
              fgColor: { rgb: categoryColor.bg.replace('#', '') },
            },
            font: { name: 'Aptos Narrow', sz: 10, color: { rgb: '000000' } },
            alignment: {
              horizontal: c === 1 ? 'left' : 'center',
              vertical: 'center',
            },
            border: {
              top: { style: 'thin', color: { rgb: 'D3D3D3' } },
              bottom: { style: 'thin', color: { rgb: 'D3D3D3' } },
              left: { style: 'thin', color: { rgb: 'D3D3D3' } },
              right: { style: 'thin', color: { rgb: 'D3D3D3' } },
            },
          };
        }
      }

      XLSX.utils.book_append_sheet(wb, ws, 'ActiveAlerts');
      const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      XLSX.writeFile(wb, `StatMach_ActiveAlerts_${date}.xlsx`, {
        cellStyles: true,
        bookSST: true,
      });
    } catch (error) {
      console.error('Excel export error:', error);
      throw new Error('Excel export failed: ' + error.message);
    }
  }, [filteredAlerts, timeZone]);

  useEffect(() => {
    setCards(cardsData);

    const initialSelections = {};
    cardsData.forEach((card) => {
      initialSelections[card.title] = [...card.alertCategory];
    });
    setSelectedCategoriesMap(initialSelections);

    if (!selectedCategory && cardsData.length > 0) {
      setSelectedCategory(cardsData[0].title);
    }
  }, [cardsData, selectedCategory]);

  const handleSelectChange = useCallback((value, cardTitle) => {
    const filtered = value.filter((v) => v !== '__all__');
    setSelectedCategoriesMap((prev) => ({ ...prev, [cardTitle]: filtered }));
  }, []);

  const handleSelectAll = useCallback(
    (alertCategorySet, cardTitle) => {
      const allOptions = [...alertCategorySet];
      const alreadyAll = selectedCategoriesMap[cardTitle]?.length === allOptions.length;
      const newSelection = alreadyAll ? [] : allOptions;
      setSelectedCategoriesMap((prev) => ({
        ...prev,
        [cardTitle]: newSelection,
      }));
    },
    [selectedCategoriesMap],
  );

  // Memoize filtered data for each category with sorting
  const getFilteredData = useCallback(
    (cardTitle) => {
      const selected = selectedCategoriesMap[cardTitle] || [];
      const dateField = timeZone === 'UTC' ? 'StartDate' : 'StartDateIst';

      return filteredAlerts
        .filter((alert) => alert.DashboardBucket === cardTitle)
        .filter((alert) => (selected.length === 0 ? true : selected.includes(alert.AlertCategory)))
        .sort((a, b) => {
          // Primary sort by date and time
          const dateA = a[dateField] ? new Date(a[dateField]) : new Date(0);
          const dateB = b[dateField] ? new Date(b[dateField]) : new Date(0);
          if (dateA.getTime() !== dateB.getTime()) {
            return dateA - dateB;
          }
          // Secondary sort by StaffNo for crew alerts or FlightNo for flight alerts
          if (a.AlertGroup === 'Flight' && b.AlertGroup === 'Flight') {
            return (a.FlightNo || '').localeCompare(b.FlightNo || '');
          } else if (a.AlertGroup !== 'Flight' && b.AlertGroup !== 'Flight') {
            return (a.StaffNo || '').localeCompare(b.StaffNo || '');
          }
          // If mixed types, prioritize crew alerts
          return a.AlertGroup !== 'Flight' ? -1 : 1;
        });
    },
    [filteredAlerts, selectedCategoriesMap, timeZone],
  );

  const handleCardClick = useCallback((alert) => {
    setSelectedAlert(alert);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedAlert(null);
  }, []);

  const handleSnackbarClose = useCallback((event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbarOpen(false);
  }, []);

  // Memoize crewListData for the filter component
  const crewListData = useMemo(() => {
    return allAlerts.map((alert) => ({
      StaffOrFlight: alert.StaffNo || alert.FlightNo || alert.StaffOrFlight,
      AlertGroup: alert.AlertGroup,
      Rank: alert.Rank,
      Base: alert.Base,
      Fleet: alert.Fleet,
      AlertCategory: alert.AlertCategory,
      FunctionCode: alert.FunctionCode,
      StartDate: alert.StartDate,
      StartDateIst: alert.StartDateIst,
    }));
  }, [allAlerts]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#f5f5f5',
      }}
    >
      <Navbar name="🚨 Active Alert Dashboard" loadDate={ActiveAlertsLastUpdate} />
      <Container
        maxWidth="xxl"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {!loading && !showNoData && (
          <Grid container spacing={2} mt={1} mb={2}>
            <Grid size={{ xs: 12 }}>
              <ActiveAlertFilter
                onFilterChange={handleFilterChange}
                loadDate={ActiveAlertsLastUpdate}
                crewListData={crewListData}
                timeZone={timeZone}
                setTimeZone={setTimeZone}
                handleExportAllFilteredData={handleExportAllFilteredData}
              />
            </Grid>
          </Grid>
        )}
        {(loading || showNoData) && (
          <LoaderComponent
            progress={progress}
            showNoData={showNoData}
            onRefresh={handleRefresh}
            message={loaderMessage}
          />
        )}
        {!loading && !showNoData && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              flex: 1,
              gap: 2,
              width: '100%',
              overflow: 'hidden',
            }}
          >
            {/* Fixed Left Sidebar */}
            <Box
              sx={{
                position: 'fixed',
                top: '150px',
                left: 20,
                width: 300,
                // height: "100%",
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                p: 0,
                m: 0,
                zIndex: 10,
                borderRadius: 2,
                boxShadow: 3,
              }}
            >
              {cards.slice(0, 5).map((card, i) => {
                const filteredData = getFilteredData(card.title);
                const totalCards = filteredData.length;
                const crewSet = new Set();
                const flightSet = new Set();

                filteredData.forEach((alert) => {
                  if (alert.StaffNo) crewSet.add(alert.StaffNo);
                  if (alert.FlightNo) flightSet.add(alert.FlightNo);
                });

                const handleDownload = () => {
                  if (!filteredData.length) return;

                  const columns = [
                    'Name',
                    'Rank',
                    'Base',
                    'Fleet',
                    'Alert',
                    'AlertCategory',
                    'DashboardBucket',
                    'FlightNo',
                    'StartDate',
                    'StartDateIst',
                    'AlertGroup',
                    'StaffNo',
                    'FunctionCode',
                  ];

                  // Create export data with proper column headers
                  const exportData = filteredData.map((alert) => {
                    const newRow = {};
                    columns.forEach((col) => {
                      // Use "-" instead of "0" for empty values
                      newRow[col] =
                        alert[col] !== undefined && alert[col] !== null && alert[col] !== ''
                          ? alert[col]
                          : '-';
                    });
                    return newRow;
                  });

                  try {
                    const safeTitle = card.title.replace(/[:\\/?*[\]]/g, '_');
                    const wb = XLSX.utils.book_new();
                    const ws = XLSX.utils.aoa_to_sheet([]);

                    // Define column headers
                    const headers = columns.map((col) => col);

                    // Calculate max width for each column based on content
                    const wscols = headers.map((header) => {
                      const maxContentLength = Math.max(
                        header.length,
                        ...exportData.map((row) => String(row[header] || '-').length),
                      );
                      // Calculate width with padding, minimum 10 characters, max 50
                      return {
                        wch: Math.min(Math.max(10, maxContentLength + 4), 50),
                      };
                    });
                    ws['!cols'] = wscols;

                    // Add column headers at the top (row 1)
                    XLSX.utils.sheet_add_aoa(ws, [headers], { origin: 'A1' });

                    // Add data starting from row 2
                    const dataRows = exportData.map((row) =>
                      headers.map((header) => row[header] || '-'),
                    );
                    XLSX.utils.sheet_add_aoa(ws, dataRows, { origin: 'A2' });

                    // Define row heights
                    ws['!rows'] = [
                      { hpt: 25 }, // Column header row height
                    ];

                    // Style column headers (row 1)
                    const range = XLSX.utils.decode_range(
                      ws['!ref'] || 'A1:L' + (dataRows.length + 1),
                    );
                    for (let c = 0; c <= range.e.c; c++) {
                      const cellAddress = XLSX.utils.encode_cell({ r: 0, c });
                      const cell = ws[cellAddress] || {
                        t: 's',
                        v: headers[c] || '',
                      };
                      ws[cellAddress] = cell;
                      cell.s = {
                        fill: {
                          patternType: 'solid',
                          fgColor: { rgb: 'FF7B57' },
                        },
                        font: {
                          name: 'Aptos Narrow',
                          sz: 10,
                          bold: true,
                          color: { rgb: 'FFFFFF' },
                        },
                        alignment: { horizontal: 'center', vertical: 'center' },
                        border: {
                          top: { style: 'thin', color: { rgb: '000000' } },
                          bottom: { style: 'thin', color: { rgb: '000000' } },
                          left: { style: 'thin', color: { rgb: '000000' } },
                          right: { style: 'thin', color: { rgb: '000000' } },
                        },
                      };
                    }

                    // Style data rows with category-specific colors
                    for (let r = 1; r <= range.e.r; r++) {
                      // Since this is a single category export, use the card's color
                      const categoryColor = categoryColors[card.title] || categoryColors['Others'];

                      for (let c = 0; c <= range.e.c; c++) {
                        const cellAddress = XLSX.utils.encode_cell({ r, c });
                        const cell = ws[cellAddress] || { t: 's', v: '' };
                        ws[cellAddress] = cell;
                        cell.s = {
                          fill: {
                            patternType: 'solid',
                            fgColor: { rgb: categoryColor.bg.replace('#', '') },
                          },
                          font: {
                            name: 'Aptos Narrow',
                            sz: 10,
                            color: { rgb: '000000' },
                          },
                          alignment: {
                            horizontal: c === 1 ? 'left' : 'center',
                            vertical: 'center',
                          },
                          border: {
                            top: { style: 'thin', color: { rgb: 'D3D3D3' } },
                            bottom: { style: 'thin', color: { rgb: 'D3D3D3' } },
                            left: { style: 'thin', color: { rgb: 'D3D3D3' } },
                            right: { style: 'thin', color: { rgb: 'D3D3D3' } },
                          },
                        };
                      }
                    }

                    XLSX.utils.book_append_sheet(wb, ws, safeTitle);
                    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
                    XLSX.writeFile(wb, `${safeTitle}_Alerts_${date}.xlsx`, {
                      cellStyles: true,
                      bookSST: true,
                    });
                  } catch (error) {
                    console.error('Excel export error:', error);
                    throw new Error('Excel export failed: ' + error.message);
                  }
                };

                return (
                  <Box
                    key={i}
                    sx={{
                      cursor: 'pointer',
                      border:
                        selectedCategory === card.title
                          ? `3px solid ${
                              (categoryColors[card.title] && categoryColors[card.title].border) ||
                              '#1976d2'
                            }`
                          : 'none',
                      borderRadius: selectedCategory === card.title ? 2 : 0,
                      background: selectedCategory === card.title ? '#fff' : 'transparent',
                      p: selectedCategory === card.title ? 1 : 0,
                      m: 0,
                      transition: 'border 0.2s, background 0.2s',
                    }}
                    onClick={() => setSelectedCategory(card.title)}
                  >
                    <AlertCard
                      {...card}
                      totalAlert={totalCards}
                      crewCount={crewSet.size}
                      flightCount={flightSet.size}
                      selectedCategories={selectedCategoriesMap[card.title] || []}
                      handleSelectChange={handleSelectChange}
                      handleSelectAll={handleSelectAll}
                      onDownload={handleDownload}
                      isSelected={selectedCategory === card.title}
                    />
                  </Box>
                );
              })}
            </Box>
            {/* Right Content Area */}
            <Box
              sx={() => {
                const cardTitle = selectedCategory || (cards[0] && cards[0].title);
                const color =
                  (categoryColors[cardTitle] && categoryColors[cardTitle].border) || '#1976d2';
                return {
                  ml: '310px', // Offset for fixed left sidebar
                  flex: 1,
                  minWidth: 0,
                  height: '100%',
                  // overflowY: "auto",
                  border: cardTitle ? `4px solid ${color}` : 'none',
                  borderRadius: 2,
                  padding: cardTitle ? 1.5 : 0,
                  background: '#fff',
                  boxSizing: 'border-box',
                  transition: 'border 0.2s',
                };
              }}
            >
              {(() => {
                const cardTitle = selectedCategory || (cards[0] && cards[0].title);
                if (!cardTitle) return null;

                const filteredData = getFilteredData(cardTitle);
                const paginatedAlerts = filteredData.slice(
                  (currentPage - 1) * pageSize,
                  currentPage * pageSize,
                );
                const totalPages = Math.ceil(filteredData.length / pageSize);
                const color =
                  (categoryColors[cardTitle] && categoryColors[cardTitle].border) || '#1976d2';

                return (
                  <>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: 1,
                        background: `linear-gradient(to right, ${color}20, transparent)`,
                        p: 0,
                        borderRadius: 1,
                      }}
                    >
                      <Typography
                        variant="h5"
                        sx={{
                          textTransform: 'uppercase',
                          letterSpacing: '3px',
                          fontWeight: 'bold',
                          background: `linear-gradient(to right, ${color}, ${color}80)`,
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          marginRight: 2,
                          fontFamily: 'Montserrat',
                        }}
                      >
                        {cardTitle} Alerts
                      </Typography>
                      <Box
                        sx={{
                          height: 5,
                          background: `linear-gradient(to right, ${color}, transparent)`,
                          borderRadius: 1,
                        }}
                      />
                    </Box>
                    <Box
                      sx={{
                        width: '100%',
                        overflowX: 'auto',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: `repeat(${fixedCols}, 1fr)`,
                          gridTemplateRows: `repeat(${fixedRows}, 1fr)`,
                          gap: 1,
                          minWidth: fixedCols * 100,
                        }}
                      >
                        {paginatedAlerts.map((alert, j) => (
                          <Box key={j} sx={{ boxShadow: 1 }}>
                            {(() => {
                              const cat = alert.DashboardBucket;
                              const color = categoryColors[cat] || {
                                bg: '#fff',
                                border: '#ccc',
                              };
                              if (alert.AlertGroup === 'Flight') {
                                return (
                                  <FlightCard
                                    alert={alert}
                                    onClick={handleCardClick}
                                    bg={color.bg}
                                    border={color.border}
                                    timeZone={timeZone}
                                  />
                                );
                              } else {
                                return (
                                  <CrewCard
                                    alert={alert}
                                    onClick={handleCardClick}
                                    bg={color.bg}
                                    border={color.border}
                                    timeZone={timeZone}
                                  />
                                );
                              }
                            })()}
                          </Box>
                        ))}
                      </Box>
                    </Box>
                    {totalPages > 1 && (
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          mt: 2,
                          p: 1,
                        }}
                      >
                        <Pagination
                          count={totalPages}
                          page={currentPage}
                          onChange={(event, page) => setCurrentPage(page)}
                          color="primary"
                          size="small"
                        />
                      </Box>
                    )}
                  </>
                );
              })()}
            </Box>
          </Box>
        )}
      </Container>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleSnackbarClose} severity="success" sx={{ width: '100%' }}>
          Data refreshed successfully!
        </Alert>
      </Snackbar>
      <AlertDetailsModal
        open={!!selectedAlert}
        onClose={handleCloseModal}
        alert={selectedAlert}
        timeZone={timeZone}
      />
    </Box>
  );
};
export default React.memo(ActiveAlerts);
