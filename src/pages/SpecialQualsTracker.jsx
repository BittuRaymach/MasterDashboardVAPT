import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
  Fade,
  Zoom,
  Slide,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableFooter,
  Menu,
  MenuItem,
  IconButton,
  Backdrop,
  alpha,
  Chip,
} from '@mui/material';
import { fetchGetSpecialQual } from '../app/features/SpecialQualsTracker/getSpecialQualSlice';
import Filters from '../components/SpecialQualsTracker/Filters';
import CatLvtoQualifiedChart from '../components/SpecialQualsTracker/CatLvtoQualifiedChart';
import CriticalAirfieldsChart from '../components/SpecialQualsTracker/CriticalAirfieldsChart';
import EligibleNotQualifiedChart from '../components/SpecialQualsTracker/EligibleNotQualifiedChart';
import MonsoonQualifiedCrewChart from '../components/SpecialQualsTracker/MonsoonQualifiedCrewChart';
import FilterEffectOverlay from '../components/SpecialQualsTracker/FilterEffectOverlay';
import Loader from '../components/SpecialQualsTracker/Loader';
import Navbar from '../components/Navbar';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import ExportTable from '../components/SpecialQualsTracker/ExportTable';
import { useAuth } from '../Context/AuthUtils';
import ExcelFilter from '../components/ExcelFilter';
import { ArrowDown, ArrowUp, CircleX, Funnel, X } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

const colors = {
  primary: '#3f51b5',
  secondary: '#f50057',
  accent: '#ff9800',
  white: '#ffffff',
  cardHeader: '#5c6bc0',
  background: '#f8fafc',
  text: '#37474f',
  headerBg: '#3f51b5',
  headerText: '#ffffff',
  evenRow: '#f5f5f5',
  border: '#e0e0e0',
};

const SpecialQualsTracker = () => {
  const dispatch = useDispatch();
  const { data: crewData, loading: crewDataLoading } = useSelector((state) => state.specialQual);
  const { loadDate } = useAuth();

  const SpecialQualsLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === 'SpecialQualsDashboard')?.lastupdated
    : undefined;

  const [filters, setFilters] = useState({
    crewId: [],
    base: [],
    rank: [],
    fleet: [],
  });

  const [openDialog, setOpenDialog] = useState(false);
  const [dialogTitle, setDialogTitle] = useState('');
  const [dialogSubtitle, setDialogSubtitle] = useState('');
  const [dialogData, setDialogData] = useState({
    qualified: [],
    notQualified: [],
  });
  const [gridColumns, setGridColumns] = useState([]);
  const [filterOptions, setFilterOptions] = useState({
    crewIds: [],
    bases: [],
    ranks: [],
    fleets: [],
  });
  const [loading, setLoading] = useState(true);
  const [filterEffect, setFilterEffect] = useState(false);
  const [dialogToggle, setDialogToggle] = useState('qualified');
  const [dialogType, setDialogType] = useState('');
  const [eligibilityType, setEligibilityType] = useState('');
  const [noData, setNoData] = useState(false);
  const [isIntersectionDialog, setIsIntersectionDialog] = useState(false);

  const [tableFilters, setTableFilters] = useState({});
  const [tableSortConfig, setTableSortConfig] = useState({
    key: null,
    direction: 'asc',
  });
  const [tablePage, setTablePage] = useState(0);
  const [tableRowsPerPage, setTableRowsPerPage] = useState(100);

  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [currentSortColumn, setCurrentSortColumn] = useState(null);
  const [isFiltering, setIsFiltering] = useState(false);

  const cleanRowData = useCallback((row) => {
    const cleanedRow = {};
    Object.keys(row).forEach((key) => {
      cleanedRow[key] =
        row[key] === null || row[key] === undefined || row[key] === '' ? '-' : String(row[key]);
    });
    return cleanedRow;
  }, []);

  useEffect(() => {
    if (crewData && crewData.length > 0) {
      setFilterOptions({
        crewIds: [...new Set(crewData.map((item) => item.ID))].sort(),
        bases: [...new Set(crewData.map((item) => item.Base))].sort(),
        ranks: [...new Set(crewData.map((item) => item.Rank))].sort(),
        fleets: [...new Set(crewData.map((item) => item.Fleet))].sort(),
      });
    }
  }, [crewData]);

  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const fetchData = async () => {
      setLoading(true);
      setNoData(false);
      try {
        dispatch(fetchGetSpecialQual());
      } catch (error) {
        console.error('Error fetching data:', error);
        setNoData(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dispatch]);

  useEffect(() => {
    setFilterEffect(true);
    const timer = setTimeout(() => setFilterEffect(false), 800);
    return () => clearTimeout(timer);
  }, [filters]);

  const getFilteredData = useMemo(() => {
    if (!crewData) return [];

    return crewData.filter(
      (item) =>
        (filters.crewId.length === 0 || filters.crewId.includes(item.ID)) &&
        (filters.base.length === 0 || filters.base.includes(item.Base)) &&
        (filters.rank.length === 0 || filters.rank.includes(item.Rank)) &&
        (filters.fleet.length === 0 || filters.fleet.includes(item.Fleet)),
    );
  }, [crewData, filters]);

  const filteredCrewData = getFilteredData;

  const getCatLvtoChartData = useMemo(() => {
    if (!filteredCrewData || filteredCrewData.length === 0) {
      return {
        labels: ['LVTO GRND', 'LVTO', 'CAT SIM', 'CAT III'],
        datasets: [
          {
            label: 'CP',
            data: [0, 0, 0, 0],
            counts: [0, 0, 0, 0],
            totalCounts: [0, 0, 0, 0],
            backgroundColor: colors.primary,
          },
          {
            label: 'FO',
            data: [0, 0, 0, 0],
            counts: [0, 0, 0, 0],
            totalCounts: [0, 0, 0, 0],
            backgroundColor: colors.secondary,
          },
        ],
      };
    }

    const qualifications = ['LVTO GRND', 'LVTO', 'CAT SIM', 'CAT III'];
    const ranks = ['CP', 'FO'];

    const datasets = ranks.map((rank) => {
      const data = [];
      const counts = [];
      const totalCounts = [];

      qualifications.forEach((qual) => {
        const rankCrew = filteredCrewData.filter((crew) => crew.Rank === rank);
        const total = rankCrew.length;
        const qualified = rankCrew.filter((crew) => crew[qual] === 'Qualified').length;
        const percentage = total > 0 ? Math.round((qualified / total) * 100) : 0;

        data.push(percentage);
        counts.push(qualified);
        totalCounts.push(total);
      });

      return {
        label: rank,
        data,
        counts,
        totalCounts,
        backgroundColor: rank === 'CP' ? colors.primary : colors.secondary,
      };
    });

    return { labels: qualifications, datasets };
  }, [filteredCrewData]);

  const getCriticalAirfieldsChartData = useMemo(() => {
    if (!filteredCrewData || filteredCrewData.length === 0) {
      return {
        individual: {
          labels: ['No Data'],
          datasets: [
            {
              data: [0],
              backgroundColor: colors.primary,
            },
          ],
          tooltipData: [{ count: 0, percentage: 0, label: 'No Data' }],
        },
        intersection: {
          labels: ['No Data'],
          datasets: [
            {
              data: [0],
              backgroundColor: colors.secondary,
            },
          ],
          tooltipData: [{ count: 0, percentage: 0, label: 'No Data' }],
        },
      };
    }

    const airfields = ['CCJ', 'KTM', 'IXE'];

    const individualData = airfields.map((airfield) => {
      const qualified = filteredCrewData.filter((crew) => crew[airfield] === 'Qualified').length;
      const total = filteredCrewData.length;
      const percentage = total > 0 ? Math.round((qualified / total) * 100) : 0;

      return {
        airfield,
        count: qualified,
        percentage,
        label: airfield,
        sets: [airfield],
      };
    });

    const intersections = [
      { sets: ['CCJ', 'KTM'], label: 'CCJ ∩ KTM' },
      { sets: ['CCJ', 'IXE'], label: 'CCJ ∩ IXE' },
      { sets: ['KTM', 'IXE'], label: 'KTM ∩ IXE' },
      { sets: ['CCJ', 'KTM', 'IXE'], label: 'CCJ ∩ KTM ∩ IXE' },
    ];

    const intersectionData = intersections.map((inter) => {
      const qualified = filteredCrewData.filter((crew) =>
        inter.sets.every((airfield) => crew[airfield] === 'Qualified'),
      ).length;
      const total = filteredCrewData.length;
      const percentage = total > 0 ? Math.round((qualified / total) * 100) : 0;

      return {
        label: inter.label,
        count: qualified,
        percentage,
        sets: inter.sets,
      };
    });

    return {
      individual: {
        labels: individualData.map((d) => d.label),
        datasets: [
          {
            data: individualData.map((d) => d.count),
            backgroundColor: [colors.primary, colors.secondary, colors.accent],
            borderColor: colors.white,
            borderWidth: 2,
          },
        ],
        tooltipData: individualData,
      },
      intersection: {
        labels: intersectionData.map((d) => d.label),
        datasets: [
          {
            data: intersectionData.map((d) => d.count),
            backgroundColor: [colors.primary, colors.secondary, colors.accent, colors.cardHeader],
            borderColor: colors.white,
            borderWidth: 2,
          },
        ],
        tooltipData: intersectionData,
      },
    };
  }, [filteredCrewData]);

  const getMonsoonQualifiedCrewChartData = useMemo(() => {
    if (!filteredCrewData || filteredCrewData.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [
          {
            data: [0],
            percentages: [0],
            backgroundColor: colors.primary,
            borderColor: colors.primary,
            borderWidth: 1,
          },
        ],
      };
    }

    const ranks = ['CP', 'FO'];
    const data = ranks.map((rank) => {
      return filteredCrewData.filter((crew) => crew.Rank === rank && crew.Monsoon === 'Qualified')
        .length;
    });

    const totalQualified = data.reduce((a, b) => a + b, 0);
    const percentages = data.map((value) =>
      totalQualified > 0 ? Math.round((value / totalQualified) * 100) : 0,
    );

    return {
      labels: ranks,
      datasets: [
        {
          data,
          percentages,
          backgroundColor: [colors.primary, colors.secondary],
          borderColor: [colors.primary, colors.secondary],
          borderWidth: 1,
        },
      ],
    };
  }, [filteredCrewData]);

  const getEligibleNotQualifiedChartData = useMemo(() => {
    if (!filteredCrewData || filteredCrewData.length === 0) {
      return {
        labels: ['LVTO Eligible', 'CAT III Eligible'],
        datasets: [
          {
            data: [0, 0],
            percentages: [0, 0],
            backgroundColor: [colors.primary, colors.secondary],
            borderColor: [colors.white, colors.white],
            borderWidth: 2,
          },
        ],
      };
    }

    const cat3Eligible = filteredCrewData.filter(
      (crew) => crew.CAT_III_Eligibility === 'Eligible',
    ).length;

    const lvtoEligible = filteredCrewData.filter(
      (crew) => crew.LVTO_Eligibility === 'Eligible',
    ).length;

    return {
      labels: ['LVTO Eligible', 'CAT III Eligible'],
      datasets: [
        {
          data: [lvtoEligible, cat3Eligible],
          percentages: [0, 0],
          backgroundColor: [colors.primary, colors.secondary],
          borderColor: [colors.white, colors.white],
          borderWidth: 2,
        },
      ],
    };
  }, [filteredCrewData]);

  const specialQualColumns = useMemo(
    () => [
      { field: 'ID', headerName: 'Crew ID', width: 80, type: 'text' },
      { field: 'Name', headerName: 'Name', width: 150, type: 'text' },
      { field: 'Base', headerName: 'Base', width: 80, type: 'text' },
      { field: 'Rank', headerName: 'Rank', width: 80, type: 'text' },
      { field: 'Fleet', headerName: 'Fleet', width: 80, type: 'text' },
      {
        field: 'Qualification',
        headerName: 'Airfield',
        width: 100,
        type: 'text',
      },
      {
        field: 'QualStatus',
        headerName: 'Qual Status',
        width: 100,
        type: 'text',
      },
    ],
    [],
  );

  const monsoonQualColumns = useMemo(
    () => [
      { field: 'ID', headerName: 'Crew ID', width: 80, type: 'text' },
      { field: 'Name', headerName: 'Name', width: 150, type: 'text' },
      { field: 'Base', headerName: 'Base', width: 80, type: 'text' },
      { field: 'Rank', headerName: 'Rank', width: 80, type: 'text' },
      { field: 'Fleet', headerName: 'Fleet', width: 80, type: 'text' },
      {
        field: 'Monsoon',
        headerName: 'Monsoon Status',
        width: 120,
        type: 'text',
      },
      {
        field: 'MonsoonSeasons',
        headerName: 'Monsoon Seasons',
        width: 120,
        type: 'text',
      },
      {
        field: 'BlockHours',
        headerName: 'Block Hours',
        width: 100,
        type: 'number',
      },
    ],
    [],
  );

  const eligibleColumns = useMemo(
    () => ({
      cat3: [
        { field: 'ID', headerName: 'Crew ID', width: 80, type: 'text' },
        { field: 'Name', headerName: 'Name', width: 150, type: 'text' },
        { field: 'Rank', headerName: 'Rank', width: 80, type: 'text' },
        { field: 'Base', headerName: 'Base', width: 80, type: 'text' },
        { field: 'Fleet', headerName: 'Fleet', width: 80, type: 'text' },
        {
          field: 'LineReleaseDate',
          headerName: 'Line Release Date',
          width: 130,
          type: 'date',
        },
        {
          field: 'BlockHours',
          headerName: 'Block Hours',
          width: 100,
          type: 'number',
        },
        {
          field: 'CAT_III_Eligibility',
          headerName: 'Eligibility',
          width: 100,
          type: 'text',
        },
      ],
      lvto: [
        { field: 'ID', headerName: 'Crew ID', width: 80, type: 'text' },
        { field: 'Name', headerName: 'Name', width: 150, type: 'text' },
        { field: 'Rank', headerName: 'Rank', width: 80, type: 'text' },
        { field: 'Base', headerName: 'Base', width: 80, type: 'text' },
        { field: 'Fleet', headerName: 'Fleet', width: 80, type: 'text' },
        {
          field: 'LineReleaseDate',
          headerName: 'Line Release Date',
          width: 130,
          type: 'date',
        },
        {
          field: 'BlockHours',
          headerName: 'Block Hours',
          width: 100,
          type: 'number',
        },
        {
          field: 'LVTO_Eligibility',
          headerName: 'Eligibility',
          width: 100,
          type: 'text',
        },
      ],
    }),
    [],
  );

  const resetFilters = useCallback(
    () => setFilters({ crewId: [], base: [], rank: [], fleet: [] }),
    [],
  );

  const handleChartClick = useCallback(
    (title, type, details) => {
      let dynamicTitle = title;
      let subtitle = '';

      if (details && details.airfields) {
        dynamicTitle = `${details.airfields.join(' & ')} Qualified Crew`;
        subtitle = details.airfields.join(', ');
      } else if (type === 'cat-lvto' && details) {
        subtitle = `${details.rank} - ${details.qualification}`;
      } else if (type === 'monsoon' && details) {
        subtitle = details.rank;
      } else if (details && details.category) {
        subtitle = details.category;
      }

      setDialogTitle(dynamicTitle);
      setDialogSubtitle(subtitle);
      setDialogType(type);

      if (type === 'cat-lvto' || type === 'critical' || type === 'monsoon') {
        setDialogToggle('qualified');
      } else if (type === 'eligible') {
        setDialogToggle('eligible');
      }

      let data = { qualified: [], notQualified: [] };
      const allAirfields = ['CCJ', 'KTM', 'IXE'];

      if (type === 'critical') {
        const { airfields, isIntersection } = details || {};
        setIsIntersectionDialog(!!isIntersection);

        if (airfields) {
          if (!isIntersection) {
            const airfield = airfields[0];
            const qualified = filteredCrewData
              .filter((crew) => crew[airfield] === 'Qualified')
              .map((crew) => ({
                ...crew,
                Qualification: airfield,
                QualStatus: crew[airfield],
              }));

            const notQualified = filteredCrewData
              .filter((crew) => crew[airfield] !== 'Qualified')
              .map((crew) => ({
                ...crew,
                Qualification: airfield,
                QualStatus: crew[airfield],
              }));

            data.qualified = qualified;
            data.notQualified = notQualified;
          } else {
            const qualified = filteredCrewData
              .filter((crew) => airfields.every((airfield) => crew[airfield] === 'Qualified'))
              .map((crew) => ({
                ...crew,
                Qualification: airfields.join(', '),
                QualStatus: 'Qualified',
              }));

            data.qualified = qualified;
            data.notQualified = [];
          }
        } else {
          const qualified = filteredCrewData
            .filter((crew) => allAirfields.some((airfield) => crew[airfield] === 'Qualified'))
            .map((crew) => {
              const qualifications = allAirfields.filter(
                (airfield) => crew[airfield] === 'Qualified',
              );
              return {
                ...crew,
                Qualification: qualifications.join(', '),
                QualStatus: 'Qualified',
              };
            });

          const notQualified = filteredCrewData
            .filter((crew) => allAirfields.every((airfield) => crew[airfield] !== 'Qualified'))
            .map((crew) => ({
              ...crew,
              Qualification: 'None',
              QualStatus: 'Not Qualified',
            }));

          data.qualified = qualified;
          data.notQualified = notQualified;
        }
        setGridColumns(specialQualColumns);
      } else if (type === 'cat-lvto') {
        const { qualification, rank } = details || {};
        let filtered = filteredCrewData;

        if (qualification && rank) {
          filtered = filteredCrewData.filter((crew) => crew.Rank === rank);
        }

        const qualified = filtered
          .filter((crew) => crew[qualification] === 'Qualified')
          .map((crew) => ({
            ...crew,
            Qualification: qualification,
            QualStatus: crew[qualification],
          }));

        const notQualified = filtered
          .filter((crew) => crew[qualification] !== 'Qualified')
          .map((crew) => ({
            ...crew,
            Qualification: qualification,
            QualStatus: crew[qualification],
          }));

        data.qualified = qualified;
        data.notQualified = notQualified;
        setGridColumns(specialQualColumns);
      } else if (type === 'monsoon') {
        const { rank } = details || {};
        let filtered = filteredCrewData;

        if (rank) {
          filtered = filteredCrewData.filter((crew) => crew.Rank === rank);
        }

        const qualified = filtered.filter((crew) => crew.Monsoon === 'Qualified');
        const notQualified = filtered.filter((crew) => crew.Monsoon !== 'Qualified');

        data.qualified = qualified;
        data.notQualified = notQualified;
        setGridColumns(monsoonQualColumns);
      } else if (type === 'eligible') {
        const { category } = details || {};

        if (category === 'CAT III Eligible') {
          setEligibilityType('cat3');
          const cat3Eligible = filteredCrewData.filter(
            (crew) => crew.CAT_III_Eligibility === 'Eligible',
          );
          const cat3NotEligible = filteredCrewData.filter(
            (crew) => crew.CAT_III_Eligibility === 'Not Eligible',
          );

          data.qualified = cat3Eligible.map(cleanRowData);
          data.notQualified = cat3NotEligible.map(cleanRowData);
          setGridColumns(eligibleColumns.cat3);
        } else if (category === 'LVTO Eligible') {
          setEligibilityType('lvto');
          const lvtoEligible = filteredCrewData.filter(
            (crew) => crew.LVTO_Eligibility === 'Eligible',
          );
          const lvtoNotEligible = filteredCrewData.filter(
            (crew) => crew.LVTO_Eligibility === 'Not Eligible',
          );

          data.qualified = lvtoEligible.map(cleanRowData);
          data.notQualified = lvtoNotEligible.map(cleanRowData);
          setGridColumns(eligibleColumns.lvto);
        }
      }

      setDialogData(data);
      setOpenDialog(true);
    },
    [filteredCrewData, cleanRowData, specialQualColumns, monsoonQualColumns, eligibleColumns],
  );

  const handleCloseDialog = useCallback(() => {
    setOpenDialog(false);
    setDialogSubtitle('');
  }, []);

  const handleToggleChange = useCallback((event, newToggle) => {
    if (newToggle !== null) setDialogToggle(newToggle);
  }, []);

  const getFilteredDialogData = useMemo(() => {
    if (dialogType === 'cat-lvto' || dialogType === 'critical' || dialogType === 'monsoon') {
      return dialogToggle === 'qualified' ? dialogData.qualified : dialogData.notQualified;
    }

    if (dialogType === 'eligible') {
      return dialogToggle === 'eligible' ? dialogData.qualified : dialogData.notQualified;
    }

    return dialogToggle === 'qualified' ? dialogData.qualified : dialogData.notQualified;
  }, [dialogData, dialogToggle, dialogType]);

  const getDialogTitle = useMemo(() => {
    if (dialogType === 'eligible') {
      const typeText = eligibilityType === 'cat3' ? 'CAT III' : 'LVTO';
      const statusText = dialogToggle === 'eligible' ? 'Eligible' : 'Not Eligible';
      return `${typeText} ${statusText} Crew`;
    }
    return dialogTitle;
  }, [dialogTitle, dialogType, dialogToggle, eligibilityType]);

  const getSectionHeaders = useMemo(() => {
    if (dialogType === 'specialQual') {
      return [
        { title: 'Basic Information', from: 0, to: 4, color: 'F5F5F5' },
        { title: 'Qualification Details', from: 5, to: 7, color: 'B8CCE4' },
      ];
    } else if (dialogType === 'monsoonQual') {
      return [
        { title: 'Basic Information', from: 0, to: 4, color: 'F5F5F5' },
        { title: 'Monsoon Details', from: 5, to: 7, color: 'B8CCE4' },
      ];
    } else if (dialogType === 'eligible') {
      return [
        { title: 'Basic Information', from: 0, to: 4, color: 'F5F5F5' },
        { title: 'Eligibility Details', from: 5, to: 7, color: 'B8CCE4' },
      ];
    }
    return [];
  }, [dialogType]);

  const handleTableFilterChange = useCallback((column, filter) => {
    if (column === null) {
      setTableFilters({});
    } else {
      setTableFilters((prev) => ({
        ...prev,
        [column]: filter,
      }));
    }
  }, []);

  const handleTableSortChange = useCallback((column, direction) => {
    setTableSortConfig({ key: column, direction });
  }, []);

  const handleTablePageChange = useCallback((event, newPage) => {
    setTablePage(newPage);
  }, []);

  const handleTableRowsPerPageChange = useCallback((event) => {
    setTableRowsPerPage(parseInt(event.target.value, 10));
    setTablePage(0);
  }, []);

  useEffect(() => {
    if (openDialog) {
      setTableFilters({});
      setTableSortConfig({ key: null, direction: 'asc' });
      setTablePage(0);
      setTableRowsPerPage(100);
    }
  }, [openDialog]);

  const handleSortRequest = useCallback((event, column) => {
    event.stopPropagation();
    setCurrentSortColumn(column);
    setSortAnchorEl(event.currentTarget);
  }, []);

  const applySort = useCallback(
    (column, direction) => {
      handleTableSortChange(column, direction);
      setSortAnchorEl(null);
    },
    [handleTableSortChange],
  );

  const handleFilterChange = useCallback(
    (column, filter) => {
      setIsFiltering(true);
      setTimeout(() => {
        handleTableFilterChange(column, filter);
        setIsFiltering(false);
      }, 100);
    },
    [handleTableFilterChange],
  );

  const clearAllFilters = useCallback(() => {
    setIsFiltering(true);
    setTimeout(() => {
      handleTableFilterChange(null, null);
      setIsFiltering(false);
    }, 100);
  }, [handleTableFilterChange]);

  const activeFilterCount = Object.values(tableFilters).filter((filter) => filter).length;

  const processedData = useMemo(() => {
    let result = [...getFilteredDialogData];

    if (Object.keys(tableFilters).length > 0) {
      result = result.filter((row) => {
        return Object.entries(tableFilters).every(([column, filter]) => {
          if (!filter) return true;

          if (filter.type === 'value') {
            if (filter.values.length === 0) return true;
            return filter.values.includes(row[column]);
          } else if (filter.type === 'condition') {
            const value = row[column];
            const { condition, value1, value2 } = filter;

            if (value === null || value === undefined) return false;

            switch (condition) {
              case 'equals':
                return String(value) === String(value1);
              case 'notEqual':
                return String(value) !== String(value1);
              case 'greaterThan':
                return Number(value) > Number(value1);
              case 'greaterThanOrEqual':
                return Number(value) >= Number(value1);
              case 'lessThan':
                return Number(value) < Number(value1);
              case 'lessThanOrEqual':
                return Number(value) <= Number(value1);
              case 'between':
                return Number(value) >= Number(value1) && Number(value) <= Number(value2);
              case 'contains':
                return String(value).toLowerCase().includes(String(value1).toLowerCase());
              case 'doesNotContain':
                return !String(value).toLowerCase().includes(String(value1).toLowerCase());
              case 'beginsWith':
                return String(value).toLowerCase().startsWith(String(value1).toLowerCase());
              case 'endsWith':
                return String(value).toLowerCase().endsWith(String(value1).toLowerCase());
              default:
                return true;
            }
          }
          return true;
        });
      });
    }

    if (tableSortConfig.key) {
      result.sort((a, b) => {
        const aValue = a[tableSortConfig.key];
        const bValue = b[tableSortConfig.key];

        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        const column = gridColumns.find((col) => col.field === tableSortConfig.key);
        const columnType = column ? column.type : 'text';

        if (columnType === 'number') {
          const aNum = Number(aValue);
          const bNum = Number(bValue);
          return tableSortConfig.direction === 'asc' ? aNum - bNum : bNum - aNum;
        } else if (columnType === 'date') {
          const aDate = new Date(aValue);
          const bDate = new Date(bValue);

          if (isNaN(aDate.getTime())) return 1;
          if (isNaN(bDate.getTime())) return -1;

          return tableSortConfig.direction === 'asc' ? aDate - bDate : bDate - aDate;
        } else {
          const aStr = String(aValue).toLowerCase();
          const bStr = String(bValue).toLowerCase();
          if (aStr < bStr) return tableSortConfig.direction === 'asc' ? -1 : 1;
          if (aStr > bStr) return tableSortConfig.direction === 'asc' ? 1 : -1;
          return 0;
        }
      });
    }

    return result;
  }, [getFilteredDialogData, tableFilters, tableSortConfig, gridColumns]);

  const enhancedRows = useMemo(() => {
    return processedData.map((row, index) => ({
      id: index,
      ...row,
    }));
  }, [processedData]);

  const paginatedData = useMemo(() => {
    const startIndex = tablePage * tableRowsPerPage;
    return enhancedRows.slice(startIndex, startIndex + tableRowsPerPage);
  }, [enhancedRows, tablePage, tableRowsPerPage]);

  const NoDataMessage = () => (
    <Box
      display="flex"
      flexDirection="column"
      justifyContent="center"
      alignItems="center"
      height="60vh"
      sx={{ animation: 'fadeIn 1s ease-in-out' }}
    >
      <Typography
        variant="h6"
        sx={{
          fontFamily: 'Montserrat, sans-serif',
          color: colors.text,
          mb: 2,
          animation: 'pulse 2s infinite',
        }}
      >
        No data available
      </Typography>
      <CircularProgress color="primary" />
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0% { opacity: 0.6; }
          50% { opacity: 1; }
          100% { opacity: 0.6; }
        }
      `}</style>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: colors.background,
        fontFamily: 'Montserrat',
      }}
    >
      <Navbar name="Special Quals Tracker" loadDate={SpecialQualsLastUpdate} />
      <Container maxWidth="xxl" sx={{ flexGrow: 1, py: 2 }}>
        <Zoom in={true} timeout={500}>
          <div>
            <Filters
              filters={filters}
              setFilters={setFilters}
              resetFilters={resetFilters}
              filterOptions={filterOptions}
              SpecialQualsLastUpdate={SpecialQualsLastUpdate}
            />
          </div>
        </Zoom>
        {noData ? (
          <NoDataMessage />
        ) : (
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {[
              {
                component: CatLvtoQualifiedChart,
                data: getCatLvtoChartData,
                title: 'CAT and LVTO Qualified Crew',
                type: 'cat-lvto',
                delay: 0,
              },
              {
                component: CriticalAirfieldsChart,
                data: getCriticalAirfieldsChartData,
                title: 'Critical Sector Qualified Crew',
                type: 'critical',
                delay: 100,
              },
              {
                component: EligibleNotQualifiedChart,
                data: getEligibleNotQualifiedChartData,
                title: 'Eligible But Not Qualified Crew',
                type: 'eligible',
                delay: 300,
              },
              {
                component: MonsoonQualifiedCrewChart,
                data: getMonsoonQualifiedCrewChartData,
                title: 'Monsoon Qualified Crew',
                type: 'monsoon',
                delay: 200,
              },
            ].map(({ component: Chart, data, title, type, delay }) => (
              <Grid size={{ xs: 12, md: 6 }} key={type}>
                <Fade in={!filterEffect} timeout={800} style={{ transitionDelay: `${delay}ms` }}>
                  <Card
                    sx={{
                      borderRadius: 2,
                      boxShadow: 3,
                      transition: 'transform 0.3s',
                      position: 'relative',
                      overflow: 'hidden',
                      fontFamily: 'Montserrat',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <CardContent
                      sx={{
                        height: 360,
                        padding: 2,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                      }}
                    >
                      <Chart
                        data={data}
                        onClick={(details) => handleChartClick(title, type, details)}
                        isLoading={loading || crewDataLoading || filterEffect}
                      />
                      <FilterEffectOverlay active={filterEffect} />
                    </CardContent>
                  </Card>
                </Fade>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="xl"
        fullWidth
        TransitionComponent={Slide}
        transitionDuration={300}
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
          },
        }}
      >
        <DialogTitle
          sx={{
            background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.cardHeader} 100%)`,
            color: 'white',
            py: 2,
            px: 3,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: 'Montserrat',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'start',
            }}
          >
            <Typography variant="h6" fontWeight="bold" sx={{ fontFamily: 'Montserrat' }}>
              {getDialogTitle}
            </Typography>
            {dialogSubtitle && (
              <Typography
                variant="subtitle1"
                sx={{
                  fontFamily: 'Montserrat',
                  color: 'rgba(255, 255, 255, 0.8)',
                  mt: 0.5,
                }}
              >
                {dialogSubtitle}
              </Typography>
            )}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ExportTable
              tableData={getFilteredDialogData}
              columns={gridColumns}
              fileName={getDialogTitle}
              sectionHeaders={getSectionHeaders}
              dialogSubtitle={dialogSubtitle}
              activeTab={dialogToggle}
            />
            <Button
              onClick={handleCloseDialog}
              startIcon={<X sx={{ fontSize: '1rem' }} />}
              sx={{
                color: 'white',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.3)' },
                borderRadius: 2,
                px: 2,
                py: 1,
                fontWeight: 'bold',
                fontFamily: 'Montserrat',
              }}
            >
              Close
            </Button>
          </Box>
        </DialogTitle>
        <DialogContent
          sx={{
            p: 3,
            backgroundColor: colors.background,
            fontFamily: 'Montserrat',
          }}
        >
          {(dialogType === 'cat-lvto' || dialogType === 'critical' || dialogType === 'monsoon') && (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
              <ToggleButtonGroup
                value={dialogToggle}
                exclusive
                onChange={handleToggleChange}
                sx={{
                  borderRadius: 2,
                  '& .MuiToggleButton-root': {
                    px: 3,
                    py: 1,
                    mx: 1,
                    fontWeight: 'bold',
                    color: colors.text,
                    borderColor: 'rgba(0, 0, 0, 0.1)',
                    fontFamily: 'Montserrat',
                    '&.Mui-selected': {
                      backgroundColor: colors.primary,
                      color: 'white',
                    },
                    '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' },
                  },
                }}
              >
                <ToggleButton value="qualified">Qualified</ToggleButton>
                {!(dialogType === 'critical' && isIntersectionDialog) && (
                  <ToggleButton value="not-qualified">Not Qualified</ToggleButton>
                )}
              </ToggleButtonGroup>
            </Box>
          )}
          {dialogType === 'eligible' && (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
              <ToggleButtonGroup
                value={dialogToggle}
                exclusive
                onChange={handleToggleChange}
                sx={{
                  borderRadius: 2,
                  '& .MuiToggleButton-root': {
                    px: 3,
                    py: 1,
                    mx: 1,
                    fontWeight: 'bold',
                    color: colors.text,
                    borderColor: 'rgba(0, 0, 0, 0.1)',
                    fontFamily: 'Montserrat',
                    '&.Mui-selected': {
                      backgroundColor: colors.primary,
                      color: 'white',
                    },
                    '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' },
                  },
                }}
              >
                <ToggleButton value="eligible">Eligible</ToggleButton>
                <ToggleButton value="not-eligible">Not Eligible</ToggleButton>
              </ToggleButtonGroup>
            </Box>
          )}
          <Paper
            sx={{
              overflow: 'hidden',
              borderRadius: 2,
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              position: 'relative',
            }}
          >
            <Backdrop
              sx={{
                color: '#fff',
                zIndex: (theme) => theme.zIndex.drawer + 1,
                position: 'absolute',
                borderRadius: '8px',
              }}
              open={isFiltering}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <CircularProgress color="inherit" />
                <Typography variant="body2" sx={{ mt: 1, color: 'white' }}>
                  Applying Filters...
                </Typography>
              </Box>
            </Backdrop>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                p: 2,
              }}
            >
              <Box display="flex" alignItems="center">
                {activeFilterCount > 0 && (
                  <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                    <Chip
                      key="filter-chip"
                      icon={<Funnel fontSize="small" />}
                      label={`${activeFilterCount} filter${
                        activeFilterCount > 1 ? 's' : ''
                      } applied`}
                      color="primary"
                      size="small"
                      sx={{
                        mr: 1,
                        fontWeight: 500,
                        '& .MuiChip-label': {
                          px: 1,
                        },
                      }}
                    />
                    <IconButton
                      onClick={clearAllFilters}
                      size="small"
                      title="Clear all filters"
                      sx={{
                        borderRadius: 1,
                        '&:hover': {
                          backgroundColor: alpha(colors.primary, 0.08),
                        },
                      }}
                    >
                      <CircleX fontSize="small" />
                    </IconButton>
                  </Box>
                )}
              </Box>
            </Box>

            <TableContainer sx={{ maxHeight: 400 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    {gridColumns.map((column) => (
                      <TableCell
                        key={column.field}
                        align="left"
                        sx={{
                          backgroundColor: '#c71b27ff',
                          color: 'white',
                          fontFamily: 'Montserrat',
                          fontWeight: 'bold',
                          border: '1px solid #fff',
                          padding: '8px',
                          lineHeight: '1.2',
                          fontSize: '11px',
                          whiteSpace: 'normal',
                          overflow: 'hidden',
                          wordBreak: 'break-word',
                          position: 'sticky',
                          width: column.width,
                          minWidth: column.width,
                          maxWidth: column.width,
                        }}
                      >
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                          <Typography variant="inherit">{column.headerName}</Typography>
                          <Box display="flex" alignItems="center">
                            <IconButton
                              size="small"
                              onClick={(e) => handleSortRequest(e, column.field)}
                              sx={{
                                color: 'white',
                                p: 0.2,
                                '&:hover': {
                                  backgroundColor: alpha('#fff', 0.2),
                                },
                              }}
                            >
                              {tableSortConfig.key === column.field ? (
                                tableSortConfig.direction === 'asc' ? (
                                  <ArrowUp fontSize="small" />
                                ) : (
                                  <ArrowDown fontSize="small" />
                                )
                              ) : (
                                <ArrowUp fontSize="small" sx={{ opacity: 0.5 }} />
                              )}
                            </IconButton>
                            <ExcelFilter
                              column={column.field}
                              data={getFilteredDialogData}
                              onFilterChange={handleFilterChange}
                              currentFilters={tableFilters}
                              columnType={column.type || 'auto'}
                            />
                          </Box>
                        </Box>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedData.map((row) => (
                    <TableRow
                      key={row.id}
                      sx={{
                        backgroundColor:
                          row.id % 2 === 0 ? alpha(colors.primary, 0.05) : 'transparent',
                        '&:hover': {
                          backgroundColor: alpha(colors.primary, 0.1),
                        },
                      }}
                    >
                      {gridColumns.map((column) => (
                        <TableCell
                          key={`${column.field}-${row.id}`}
                          align="left"
                          sx={{
                            fontFamily: 'Montserrat',
                            fontWeight: 'medium',
                            border: '1px solid #ddd',
                            padding: '4px',
                            lineHeight: '1.5',
                            fontSize: '12px',
                            width: column.width,
                            minWidth: column.width,
                            maxWidth: column.width,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {row[column.field] || '-'}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow>
                    <TableCell
                      colSpan={gridColumns.length}
                      align="left"
                      sx={{
                        fontFamily: 'Montserrat',
                        fontWeight: 'bold',
                        border: '1px solid #ddd',
                        padding: '8px',
                        lineHeight: '1.5',
                        fontSize: '12px',
                        backgroundColor: '#f5f5f5',
                      }}
                    >
                      Total Rows: {enhancedRows.length}
                    </TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={enhancedRows.length}
              rowsPerPage={tableRowsPerPage}
              page={tablePage}
              onPageChange={handleTablePageChange}
              onRowsPerPageChange={handleTableRowsPerPageChange}
            />

            <Menu
              anchorEl={sortAnchorEl}
              open={Boolean(sortAnchorEl)}
              onClose={() => setSortAnchorEl(null)}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'left',
              }}
              PaperProps={{
                sx: {
                  borderRadius: 1.5,
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                  mt: 0.5,
                },
              }}
            >
              <MenuItem
                onClick={() => applySort(currentSortColumn, 'asc')}
                selected={
                  tableSortConfig.key === currentSortColumn && tableSortConfig.direction === 'asc'
                }
              >
                <Box display="flex" alignItems="center">
                  <ArrowUp fontSize="small" sx={{ mr: 1 }} />
                  Sort Ascending
                </Box>
              </MenuItem>
              <MenuItem
                onClick={() => applySort(currentSortColumn, 'desc')}
                selected={
                  tableSortConfig.key === currentSortColumn && tableSortConfig.direction === 'desc'
                }
              >
                <Box display="flex" alignItems="center">
                  <ArrowDown fontSize="small" sx={{ mr: 1 }} />
                  Sort Descending
                </Box>
              </MenuItem>
            </Menu>
          </Paper>
        </DialogContent>
      </Dialog>
      {(loading || crewDataLoading) && <Loader />}
    </Box>
  );
};

export default SpecialQualsTracker;
