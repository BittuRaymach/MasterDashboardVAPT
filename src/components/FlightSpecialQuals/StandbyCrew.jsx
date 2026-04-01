import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Autocomplete,
  TextField,
  Alert,
  Grow,
} from '@mui/material';
import { Download, Users, RefreshCw } from 'lucide-react';
import { useMemo, useState, useEffect, useCallback } from 'react';
import * as XLSX from 'xlsx-js-style';

const sanitizeFileName = (fileName) => {
  return fileName.replace(/[^\w\s-]/gi, '').replace(/\s+/g, '_');
};
const StandbyCrew = ({
  standbyAvailable,
  selectedStandbyType,
  handleStandbyTypeClick,
  filteredCrewData,
  getRankColor,
  getCrewStatusColor,
}) => {
  const [filters, setFilters] = useState({
    rank: [],
    dutyStation: [],
    fleet: [],
    crewStatus: [],
    date: [],
  });

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setFilters({
        rank: [],
        dutyStation: [],
        fleet: [],
        crewStatus: [],
        date: [],
      });
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [selectedStandbyType]);
  
  const filterOptions = useMemo(() => {
    const ranks = new Set();
    const dutyStations = new Set();
    const fleets = new Set();
    const crewStatuses = new Set();
    const dates = new Set();
    (filteredCrewData || []).forEach((crew) => {
      if (crew.rank) ranks.add(crew.rank);
      if (crew.base) dutyStations.add(crew.base);
      if (crew.fleet) fleets.add(crew.fleet);
      if (crew.crewStatus) crewStatuses.add(crew.crewStatus);
      if (crew.date) dates.add(crew.date);
    });
    return {
      rank: Array.from(ranks).sort(),
      dutyStation: Array.from(dutyStations).sort(),
      fleet: Array.from(fleets).sort(),
      crewStatus: Array.from(crewStatuses).sort(),
      date: Array.from(dates).sort(),
    };
  }, [filteredCrewData]);
  const uniqueCrewData = useMemo(() => {
    const crewMap = new Map();
    (filteredCrewData || []).forEach((crew) => {
      if (!crew?.id || !crew?.date) return;
      if (filters.rank.length > 0 && !filters.rank.includes(crew.rank)) return;
      if (filters.dutyStation.length > 0 && !filters.dutyStation.includes(crew.base)) return;
      if (filters.fleet.length > 0 && !filters.fleet.includes(crew.fleet)) return;
      if (filters.crewStatus.length > 0 && !filters.crewStatus.includes(crew.crewStatus)) return;
      if (filters.date.length > 0 && !filters.date.includes(crew.date)) return;
      const uniqueKey = `${crew.id}-${crew.date}`;
      if (!crewMap.has(uniqueKey)) {
        crewMap.set(uniqueKey, crew);
      }
    });
    return Array.from(crewMap.values());
  }, [filteredCrewData, filters]);
  const excelData = useMemo(() => {
    return uniqueCrewData.map((crew) => ({
      ID: crew.id?.trim() || 'N/A',
      Name: crew.name || 'Unknown',
      Rank: crew.rank || 'N/A',
      Fleet: crew.fleet || 'N/A',
      Base: crew.base || 'N/A',
      'Crew Status': crew.crewStatus || 'N/A',
      'SBY Code': crew.sbyCode || 'N/A',
      'Start Time': crew.startTime || 'N/A',
      'End Time': crew.endTime || 'N/A',
      Date: crew.date || 'N/A',
    }));
  }, [uniqueCrewData]);
  const handleExportToExcel = useCallback(() => {
    try {
      const worksheet = XLSX.utils.json_to_sheet(excelData);
      worksheet['!cols'] = [
        { wch: 15 },
        { wch: 25 },
        { wch: 10 },
        { wch: 10 },
        { wch: 10 },
        { wch: 15 },
        { wch: 10 },
        { wch: 12 },
        { wch: 12 },
        { wch: 15 },
      ];
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'StandbyCrew');
      const today = new Date();
      const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
        2,
        '0',
      )}-${String(today.getDate()).padStart(2, '0')}`;
      const filename = sanitizeFileName(`StandbyCrew_${dateStr}.xlsx`);
      XLSX.writeFile(workbook, filename);
    } catch (error) {
      console.error('Excel Export Error:', error);
      alert('Failed to export data to Excel. Please try again.');
    }
  }, [excelData]);
  const handleFilterChange = useCallback(
    (field) => (event, newValue) => {
      setFilters((prev) => ({
        ...prev,
        [field]: newValue,
      }));
    },
    [],
  );
  const handleStandbyTypeClickWithReset = useCallback(
    (type) => {
      handleStandbyTypeClick(type);
      setFilters({
        rank: [],
        dutyStation: [],
        fleet: [],
        crewStatus: [],
        date: [],
      });
    },
    [handleStandbyTypeClick],
  );
  const handleResetFilters = useCallback(() => {
    setFilters({
      rank: [],
      dutyStation: [],
      fleet: [],
      crewStatus: [],
      date: [],
    });
  }, []);
  const columnWidths = {
    id: 80,
    name: 180,
    rank: 60,
    dutyStation: 80,
    fleet: 60,
    crewStatus: 100,
    sbyCode: 80,
    date: 100,
    startTime: 80,
    endTime: 80,
  };
  const renderTags = useCallback((tagValue, getTagProps) => {
    const limit = 3;
    const overflow = tagValue.length - limit;
    return [
      ...tagValue.slice(0, limit).map((option, index) => (
        <Chip
          {...getTagProps({ index })}
          key={index}
          label={option}
          size="small"
          sx={{
            backgroundColor: '#10b981',
            color: 'white',
            fontWeight: 'bold',
            height: '20px',
            fontSize: '0.7rem',
            '& .MuiChip-deleteIcon': {
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: '16px',
            },
          }}
        />
      )),
      ...(overflow > 0
        ? [
            <Chip
              key="overflow"
              label={`+${overflow}`}
              size="small"
              sx={{
                backgroundColor: '#10b981',
                color: 'white',
                fontWeight: 'bold',
                height: '20px',
                fontSize: '0.7rem',
              }}
            />,
          ]
        : []),
    ];
  }, []);
  return (
    <Card sx={{ height: '100%', boxShadow: 4, borderRadius: 3 }}>
      <CardContent sx={{ p: 2 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Users size={20} style={{ marginRight: 8, color: '#10b981' }} />
            <Typography variant="h6" fontWeight="bold" color="#1f2937" fontSize="1rem">
              LVTO/CAT 3 Crew on Standby
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={`Total: ${uniqueCrewData.length}`}
              size="small"
              sx={{
                backgroundColor: '#dcfce7',
                color: '#166534',
                fontWeight: 'bold',
                fontFamily: 'Montserrat',
                borderRadius: 2,
                height: '24px',
                fontSize: '0.75rem',
              }}
            />
            <Button
              variant="outlined"
              startIcon={<Download size={14} />}
              onClick={handleExportToExcel}
              sx={{
                borderRadius: '20px',
                textTransform: 'none',
                fontWeight: '600',
                fontFamily: 'Montserrat',
                borderColor: '#10b981',
                color: '#10b981',
                fontSize: '0.75rem',
                py: 0.5,
                px: 1,
                '&:hover': {
                  backgroundColor: '#10b981',
                  color: '#ffffff',
                  borderColor: '#10b981',
                },
              }}
            >
              Export
            </Button>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <Grid container spacing={3} sx={{ width: 'fit-content', justifyContent: 'center' }}>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Autocomplete
                multiple
                options={filterOptions.rank}
                value={filters.rank}
                onChange={handleFilterChange('rank')}
                renderTags={renderTags}
                size="small"
                sx={{ minWidth: 200 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Rank"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '20px',
                        backgroundColor: '#ffffff',
                        '&:hover fieldset': {
                          borderColor: '#10b981',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#10b981',
                        },
                        height: '32px',
                        fontSize: '0.75rem',
                      },
                      '& .MuiInputLabel-root': {
                        fontSize: '0.75rem',
                        color: '#4b5563',
                      },
                      '& .MuiAutocomplete-tag': {
                        height: '18px',
                        fontSize: '0.65rem',
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Autocomplete
                multiple
                options={filterOptions.dutyStation}
                value={filters.dutyStation}
                onChange={handleFilterChange('dutyStation')}
                renderTags={renderTags}
                size="small"
                sx={{ minWidth: 200 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Duty Station"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '20px',
                        backgroundColor: '#ffffff',
                        '&:hover fieldset': {
                          borderColor: '#10b981',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#10b981',
                        },
                        height: '32px',
                        fontSize: '0.75rem',
                      },
                      '& .MuiInputLabel-root': {
                        fontSize: '0.75rem',
                        color: '#4b5563',
                      },
                      '& .MuiAutocomplete-tag': {
                        height: '18px',
                        fontSize: '0.65rem',
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Autocomplete
                multiple
                options={filterOptions.fleet}
                value={filters.fleet}
                onChange={handleFilterChange('fleet')}
                renderTags={renderTags}
                size="small"
                sx={{ minWidth: 200 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Fleet"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '20px',
                        backgroundColor: '#ffffff',
                        '&:hover fieldset': {
                          borderColor: '#10b981',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#10b981',
                        },
                        height: '32px',
                        fontSize: '0.75rem',
                      },
                      '& .MuiInputLabel-root': {
                        fontSize: '0.75rem',
                        color: '#4b5563',
                      },
                      '& .MuiAutocomplete-tag': {
                        height: '18px',
                        fontSize: '0.65rem',
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Autocomplete
                multiple
                options={filterOptions.crewStatus}
                value={filters.crewStatus}
                onChange={handleFilterChange('crewStatus')}
                renderTags={renderTags}
                size="small"
                sx={{ minWidth: 200 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Crew Status"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '20px',
                        backgroundColor: '#ffffff',
                        '&:hover fieldset': {
                          borderColor: '#10b981',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#10b981',
                        },
                        height: '32px',
                        fontSize: '0.75rem',
                      },
                      '& .MuiInputLabel-root': {
                        fontSize: '0.75rem',
                        color: '#4b5563',
                      },
                      '& .MuiAutocomplete-tag': {
                        height: '18px',
                        fontSize: '0.65rem',
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Autocomplete
                multiple
                options={filterOptions.date}
                value={filters.date}
                onChange={handleFilterChange('date')}
                renderTags={renderTags}
                size="small"
                sx={{ minWidth: 200 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Date"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '20px',
                        backgroundColor: '#ffffff',
                        '&:hover fieldset': {
                          borderColor: '#10b981',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#10b981',
                        },
                        height: '32px',
                        fontSize: '0.75rem',
                      },
                      '& .MuiInputLabel-root': {
                        fontSize: '0.75rem',
                        color: '#4b5563',
                      },
                      '& .MuiAutocomplete-tag': {
                        height: '18px',
                        fontSize: '0.65rem',
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Button
                variant="outlined"
                startIcon={<RefreshCw size={14} />}
                onClick={handleResetFilters}
                sx={{
                  borderRadius: '20px',
                  textTransform: 'none',
                  fontWeight: '600',
                  fontFamily: 'Montserrat',
                  borderColor: '#10b981',
                  color: '#10b981',
                  fontSize: '0.75rem',
                  py: 0.5,
                  px: 2,
                  ml: 1,
                  '&:hover': {
                    backgroundColor: '#10b981',
                    color: '#ffffff',
                    borderColor: '#10b981',
                  },
                }}
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </Box>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <Box sx={{ display: 'flex', gap: 1.9 }}>
              {standbyAvailable.map((item) => (
                <Box
                  key={item.type}
                  onClick={() => handleStandbyTypeClickWithReset(item.type)}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    p: 1.2,
                    borderRadius: 2,
                    backgroundColor:
                      selectedStandbyType === item.type ? item.color + '33' : item.bgColor,
                    border: `1.5px solid ${
                      selectedStandbyType === item.type ? item.color + 'cc' : item.color + '20'
                    }`,
                    boxShadow:
                      selectedStandbyType === item.type ? `0 3px 8px ${item.color}66` : 'none',
                    '&:hover': {
                      backgroundColor: item.color + '1a',
                      transform: 'translateY(-2px)',
                      boxShadow: `0 3px 8px ${item.color}4d`,
                      cursor: 'pointer',
                    },
                    transition: 'all 0.2s ease-in-out',
                    animation: selectedStandbyType === item.type ? 'pulse 4s infinite' : 'none',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: item.color,
                        boxShadow: `0 0 0 3px ${item.color}33`,
                        border:
                          selectedStandbyType === item.type ? `1.5px solid ${item.color}` : 'none',
                      }}
                    />
                    <Typography
                      variant="body2"
                      fontWeight={selectedStandbyType === item.type ? '700' : '600'}
                      fontFamily="Montserrat"
                      color={item.color}
                      fontSize="0.75rem"
                    >
                      {item.type}
                    </Typography>
                  </Box>
                  <Chip
                    label={item.count}
                    size="small"
                    sx={{
                      ml: 2,
                      backgroundColor: item.color,
                      color: 'white',
                      fontWeight: 'bold',
                      fontFamily: 'Montserrat',
                      minWidth: '28px',
                      height: '20px',
                      fontSize: '0.7rem',
                      transform: selectedStandbyType === item.type ? 'scale(1.05)' : 'none',
                    }}
                  />
                </Box>
              ))}
            </Box>
          </Grid>
          <Grid size={{ xs: 12 }}>
            {uniqueCrewData.length === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  my: 5,
                }}
              >
                <Grow in={true} timeout={300}>
                  <Alert
                    severity="info"
                    sx={{
                      borderRadius: 2,
                      fontSize: '1rem',
                      py: 2,
                      px: 4,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box
                        component="span"
                        sx={{
                          fontSize: '1.5rem',
                          mr: 2,
                        }}
                      >
                        ℹ️
                      </Box>
                      <Typography variant="body1" fontWeight="500">
                        No crew available on Standby.
                      </Typography>
                    </Box>
                  </Alert>
                </Grow>
              </Box>
            ) : (
              <>
                <Box
                  sx={{
                    mb: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {selectedStandbyType ? (
                      (() => {
                        const selectedItem = standbyAvailable.find(
                          (item) => item.type === selectedStandbyType,
                        );
                        return selectedItem ? (
                          <>
                            <Box
                              sx={{
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                backgroundColor: selectedItem.color,
                                boxShadow: `0 0 0 3px ${selectedItem.color}20`,
                                mr: 1,
                              }}
                            />
                            <Typography
                              variant="h6"
                              fontWeight="bold"
                              color="#1f2937"
                              fontSize="0.9rem"
                            >
                              {selectedItem.type} Crew ({selectedItem.count})
                            </Typography>
                          </>
                        ) : null;
                      })()
                    ) : (
                      <Typography variant="h6" fontWeight="bold" color="#1f2937" fontSize="0.9rem">
                        All Available Crew ({uniqueCrewData.length})
                      </Typography>
                    )}
                  </Box>
                  {filters.rank.length > 0 && (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Chip
                        label={`Rank: ${filters.rank.join(', ')}`}
                        size="small"
                        sx={{
                          backgroundColor: '#dbeafe',
                          color: '#1e40af',
                          fontWeight: 'bold',
                          fontFamily: 'Montserrat',
                          borderRadius: 2,
                          height: '20px',
                          fontSize: '0.7rem',
                        }}
                      />
                    </Box>
                  )}
                </Box>
                <TableContainer
                  component={Paper}
                  sx={{
                    boxShadow: 2,
                    borderRadius: 2,
                    height: 400,
                    overflow: 'auto',
                  }}
                >
                  <Table size="small" stickyHeader sx={{ minWidth: 800, tableLayout: 'fixed' }}>
                    <TableHead>
                      <TableRow
                        sx={{
                          backgroundColor: '#c71b27ff !important',
                          '& > *': {
                            backgroundColor: '#c71b27ff !important',
                            color: 'white !important',
                          },
                        }}
                      >
                        <TableCell
                          sx={{
                            fontWeight: 'bold',
                            fontFamily: 'Montserrat',
                            py: 1,
                            width: columnWidths.id,
                            fontSize: '0.75rem',
                            borderBottom: '1px solid #333',
                            borderRight: '1px solid #333',
                            backgroundColor: '#c71b27ff !important',
                            color: 'white !important',
                          }}
                        >
                          ID
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 'bold',
                            fontFamily: 'Montserrat',
                            py: 1,
                            width: columnWidths.name,
                            fontSize: '0.75rem',
                            borderBottom: '1px solid #333',
                            borderRight: '1px solid #333',
                            backgroundColor: '#c71b27ff !important',
                            color: 'white !important',
                          }}
                        >
                          Name
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 'bold',
                            fontFamily: 'Montserrat',
                            py: 1,
                            width: columnWidths.rank,
                            fontSize: '0.75rem',
                            borderBottom: '1px solid #333',
                            borderRight: '1px solid #333',
                            backgroundColor: '#c71b27ff !important',
                            color: 'white !important',
                          }}
                        >
                          Rank
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 'bold',
                            fontFamily: 'Montserrat',
                            py: 1,
                            width: columnWidths.dutyStation,
                            fontSize: '0.75rem',
                            borderBottom: '1px solid #333',
                            borderRight: '1px solid #333',
                            backgroundColor: '#c71b27ff !important',
                            color: 'white !important',
                          }}
                        >
                          Duty Station
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 'bold',
                            fontFamily: 'Montserrat',
                            py: 1,
                            width: columnWidths.fleet,
                            fontSize: '0.75rem',
                            borderBottom: '1px solid #333',
                            borderRight: '1px solid #333',
                            backgroundColor: '#c71b27ff !important',
                            color: 'white !important',
                          }}
                        >
                          Fleet
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 'bold',
                            fontFamily: 'Montserrat',
                            py: 1,
                            width: columnWidths.crewStatus,
                            fontSize: '0.75rem',
                            borderBottom: '1px solid #333',
                            borderRight: '1px solid #333',
                            backgroundColor: '#c71b27ff !important',
                            color: 'white !important',
                          }}
                        >
                          Crew Status
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 'bold',
                            fontFamily: 'Montserrat',
                            py: 1,
                            width: columnWidths.sbyCode,
                            fontSize: '0.75rem',
                            borderBottom: '1px solid #333',
                            borderRight: '1px solid #333',
                            backgroundColor: '#c71b27ff !important',
                            color: 'white !important',
                          }}
                        >
                          SBY Code
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 'bold',
                            fontFamily: 'Montserrat',
                            py: 1,
                            width: columnWidths.date,
                            fontSize: '0.75rem',
                            borderBottom: '1px solid #333',
                            borderRight: '1px solid #333',
                            backgroundColor: '#c71b27ff !important',
                            color: 'white !important',
                          }}
                        >
                          Date
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 'bold',
                            fontFamily: 'Montserrat',
                            py: 1,
                            width: columnWidths.startTime,
                            fontSize: '0.75rem',
                            borderBottom: '1px solid #333',
                            borderRight: '1px solid #333',
                            backgroundColor: '#c71b27ff !important',
                            color: 'white !important',
                          }}
                        >
                          Start Time
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 'bold',
                            fontFamily: 'Montserrat',
                            py: 1,
                            width: columnWidths.endTime,
                            fontSize: '0.75rem',
                            borderBottom: '1px solid #333',
                            backgroundColor: '#c71b27ff !important',
                            color: 'white !important',
                          }}
                        >
                          End Time
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {uniqueCrewData.map((crew, index) => (
                        <TableRow
                          key={`${crew.id}-${crew.date}-${index}`}
                          sx={{
                            '&:hover': {
                              backgroundColor: '#f0f9ff',
                            },
                            '&:nth-of-type(even)': {
                              backgroundColor: '#fafafa',
                            },
                            transition: 'all 0.2s ease',
                          }}
                        >
                          <TableCell
                            sx={{
                              py: 0.8,
                              width: columnWidths.id,
                              fontSize: '0.75rem',
                              borderBottom: '1px solid #e2e8f0',
                              borderRight: '1px solid #e2e8f0',
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontWeight="600"
                              fontFamily="Montserrat"
                              noWrap
                              fontSize="0.75rem"
                            >
                              {crew.id}
                            </Typography>
                          </TableCell>
                          <TableCell
                            sx={{
                              py: 0.8,
                              width: columnWidths.name,
                              fontSize: '0.75rem',
                              borderBottom: '1px solid #e2e8f0',
                              borderRight: '1px solid #e2e8f0',
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontWeight="500"
                              fontFamily="Montserrat"
                              noWrap
                              fontSize="0.75rem"
                            >
                              {crew.name}
                            </Typography>
                          </TableCell>
                          <TableCell
                            sx={{
                              py: 0.8,
                              width: columnWidths.rank,
                              fontSize: '0.75rem',
                              borderBottom: '1px solid #e2e8f0',
                              borderRight: '1px solid #e2e8f0',
                            }}
                          >
                            <Chip
                              label={crew.rank}
                              size="small"
                              sx={{
                                backgroundColor: getRankColor(crew.rank) + '20',
                                color: getRankColor(crew.rank),
                                fontWeight: 'bold',
                                borderRadius: 2,
                                fontFamily: 'Montserrat',
                                width: '100%',
                                height: '18px',
                                fontSize: '0.65rem',
                              }}
                            />
                          </TableCell>
                          <TableCell
                            sx={{
                              py: 0.8,
                              width: columnWidths.dutyStation,
                              fontSize: '0.75rem',
                              borderBottom: '1px solid #e2e8f0',
                              borderRight: '1px solid #e2e8f0',
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontFamily="Montserrat"
                              noWrap
                              fontSize="0.75rem"
                            >
                              {crew.base}
                            </Typography>
                          </TableCell>
                          <TableCell
                            sx={{
                              py: 0.8,
                              width: columnWidths.fleet,
                              fontSize: '0.75rem',
                              borderBottom: '1px solid #e2e8f0',
                              borderRight: '1px solid #e2e8f0',
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontFamily="Montserrat"
                              noWrap
                              fontSize="0.75rem"
                            >
                              {crew.fleet}
                            </Typography>
                          </TableCell>
                          <TableCell
                            sx={{
                              py: 0.8,
                              width: columnWidths.crewStatus,
                              fontSize: '0.75rem',
                              borderBottom: '1px solid #e2e8f0',
                              borderRight: '1px solid #e2e8f0',
                            }}
                          >
                            <Chip
                              label={crew.crewStatus}
                              size="small"
                              sx={{
                                backgroundColor: getCrewStatusColor(crew.crewStatus) + '20',
                                color: getCrewStatusColor(crew.crewStatus),
                                fontWeight: 'bold',
                                borderRadius: 2,
                                fontFamily: 'Montserrat',
                                width: '100%',
                                height: '18px',
                                fontSize: '0.65rem',
                              }}
                            />
                          </TableCell>
                          <TableCell
                            sx={{
                              py: 0.8,
                              width: columnWidths.sbyCode,
                              fontSize: '0.75rem',
                              borderBottom: '1px solid #e2e8f0',
                              borderRight: '1px solid #e2e8f0',
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontFamily="Montserrat"
                              noWrap
                              fontSize="0.75rem"
                            >
                              {crew.sbyCode}
                            </Typography>
                          </TableCell>
                          <TableCell
                            sx={{
                              py: 0.8,
                              width: columnWidths.date,
                              fontSize: '0.75rem',
                              borderBottom: '1px solid #e2e8f0',
                              borderRight: '1px solid #e2e8f0',
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontWeight="500"
                              fontFamily="Montserrat"
                              noWrap
                              fontSize="0.75rem"
                            >
                              {crew.date}
                            </Typography>
                          </TableCell>
                          <TableCell
                            sx={{
                              py: 0.8,
                              width: columnWidths.startTime,
                              fontSize: '0.75rem',
                              borderBottom: '1px solid #e2e8f0',
                              borderRight: '1px solid #e2e8f0',
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontWeight="500"
                              fontFamily="Montserrat"
                              noWrap
                              fontSize="0.75rem"
                            >
                              {crew.startTime}
                            </Typography>
                          </TableCell>
                          <TableCell
                            sx={{
                              py: 0.8,
                              width: columnWidths.endTime,
                              fontSize: '0.75rem',
                              borderBottom: '1px solid #e2e8f0',
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontWeight="500"
                              fontFamily="Montserrat"
                              noWrap
                              fontSize="0.75rem"
                            >
                              {crew.endTime}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}
          </Grid>
        </Grid>
      </CardContent>
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
    </Card>
  );
};
export default StandbyCrew;
