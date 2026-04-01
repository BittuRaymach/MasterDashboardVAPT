import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Popover,
  Checkbox,
  TextField,
  Button,
  Box,
  Typography,
  Divider,
  FormControlLabel,
  IconButton,
  MenuList,
  MenuItem,
  ListItemText,
  ListItemIcon,
  Menu,
  Paper,
  useTheme,
  alpha,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';

const ExcelFilter = ({
  column,
  data,
  options, // Add this prop to receive pre-calculated options
  onFilterChange,
  currentFilters,
  columnType = 'auto',
  width = 250,
  maxHeight = 400,
}) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [selectedValues, setSelectedValues] = useState([]);
  const [rawUniqueValues, setRawUniqueValues] = useState([]);
  const [sortDirection, setSortDirection] = useState('asc');
  const [filterType, setFilterType] = useState('value');
  const [conditionType, setConditionType] = useState('');
  const [conditionValue1, setConditionValue1] = useState('');
  const [conditionValue2, setConditionValue2] = useState('');
  const [numberFiltersAnchor, setNumberFiltersAnchor] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(200); // For pagination

  const searchTimeoutRef = useRef(null);

  // Debounce search term
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm]);

  // Determine column type if set to auto
  const actualColumnType = useMemo(() => {
    if (columnType !== 'auto') return columnType;

    if (rawUniqueValues.length === 0) return 'text';

    // Check if all values are numbers
    const sampleValues = rawUniqueValues.slice(0, 100); // Check only first 100 values for performance
    const allNumbers = sampleValues.every(
      (val) => !isNaN(val) && val !== '' && val !== null && val !== undefined,
    );
    if (allNumbers) return 'number';

    // Check if all values are dates
    const allDates = sampleValues.every((val) => {
      if (!val) return false;
      const date = new Date(val);
      return !isNaN(date.getTime());
    });
    if (allDates) return 'date';

    return 'text';
  }, [rawUniqueValues, columnType]);

  // Use pre-calculated options if provided, otherwise extract from data
  useEffect(() => {
    if (options && options.length > 0) {
      setRawUniqueValues(options);
      setIsLoading(false);
    } else if (data && data.length > 0) {
      setIsLoading(true);

      // Use setTimeout to avoid blocking UI
      const timer = setTimeout(() => {
        const uniqueValues = new Set();
        for (const item of data) {
          const value = item[column];
          if (value !== undefined && value !== null) {
            uniqueValues.add(value);
          }
        }
        setRawUniqueValues(Array.from(uniqueValues));
        setIsLoading(false);
      }, 0);

      return () => clearTimeout(timer);
    } else {
      setRawUniqueValues([]);
      setIsLoading(false);
    }
  }, [data, column, options]);

  // Sort unique values based on current sort direction
  const sortedUniqueValues = useMemo(() => {
    if (!rawUniqueValues.length) return [];

    return [...rawUniqueValues].sort((a, b) => {
      if (a === null || a === undefined) return 1;
      if (b === null || b === undefined) return -1;

      if (typeof a === 'string' && typeof b === 'string') {
        return sortDirection === 'asc'
          ? a.localeCompare(b, undefined, {
              numeric: true,
              sensitivity: 'base',
            })
          : b.localeCompare(a, undefined, {
              numeric: true,
              sensitivity: 'base',
            });
      }

      if (actualColumnType === 'number') {
        const numA = Number(a);
        const numB = Number(b);
        return sortDirection === 'asc' ? numA - numB : numB - numA;
      }

      if (actualColumnType === 'date') {
        const dateA = new Date(a).getTime();
        const dateB = new Date(b).getTime();
        return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
      }

      return sortDirection === 'asc'
        ? String(a).localeCompare(String(b))
        : String(b).localeCompare(String(a));
    });
  }, [rawUniqueValues, sortDirection, actualColumnType]);

  // Optimized search filter
  const filteredValues = useMemo(() => {
    if (!debouncedSearchTerm) return sortedUniqueValues;

    const searchLower = debouncedSearchTerm.toLowerCase();
    return sortedUniqueValues.filter((value) => {
      if (value === null || value === undefined) return false;
      return String(value).toLowerCase().includes(searchLower);
    });
  }, [sortedUniqueValues, debouncedSearchTerm]);

  // Update selected values when currentFilters change
  useEffect(() => {
    if (currentFilters && currentFilters[column]) {
      if (currentFilters[column].type === 'value') {
        setSelectedValues(currentFilters[column].values || []);
        setFilterType('value');
      } else if (currentFilters[column].type === 'condition') {
        setFilterType('condition');
        setConditionType(currentFilters[column].condition || '');
        setConditionValue1(currentFilters[column].value1 || '');
        setConditionValue2(currentFilters[column].value2 || '');
      }
    } else {
      setSelectedValues([]);
      setFilterType('value');
      setConditionType('');
      setConditionValue1('');
      setConditionValue2('');
    }
  }, [currentFilters, column]);

  const handleClick = useCallback((event) => {
    event.stopPropagation(); // Prevent triggering table sort
    setAnchorEl(event.currentTarget);
  }, []);

  const handleClose = useCallback(() => {
    setAnchorEl(null);
    setSearchTerm('');
    setNumberFiltersAnchor(null);
    setVisibleCount(200); // Reset visible count when closing
  }, []);

  const handleApply = useCallback(() => {
    if (filterType === 'value') {
      onFilterChange(column, {
        type: 'value',
        values: selectedValues,
      });
    } else {
      onFilterChange(column, {
        type: 'condition',
        condition: conditionType,
        value1: conditionValue1,
        value2: conditionValue2,
      });
    }
    handleClose();
  }, [
    column,
    filterType,
    selectedValues,
    conditionType,
    conditionValue1,
    conditionValue2,
    onFilterChange,
    handleClose,
  ]);

  const handleClear = useCallback(() => {
    setSelectedValues([]);
    setConditionType('');
    setConditionValue1('');
    setConditionValue2('');
    setSearchTerm('');
    onFilterChange(column, null);
    handleClose();
  }, [column, onFilterChange, handleClose]);

  const handleSelectAll = useCallback(() => {
    if (selectedValues.length === filteredValues.length) {
      setSelectedValues([]);
    } else {
      setSelectedValues([...filteredValues]);
    }
  }, [selectedValues, filteredValues]);

  const handleToggleValue = useCallback((value) => {
    setSelectedValues((prev) => {
      const currentIndex = prev.indexOf(value);
      const newSelectedValues = [...prev];

      if (currentIndex === -1) {
        newSelectedValues.push(value);
      } else {
        newSelectedValues.splice(currentIndex, 1);
      }

      return newSelectedValues;
    });
  }, []);

  const handleSort = useCallback(
    (event) => {
      event.stopPropagation(); // Prevent triggering table sort
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    },
    [sortDirection],
  );

  const handleNumberFiltersClick = useCallback((event) => {
    event.stopPropagation();
    setNumberFiltersAnchor(event.currentTarget);
  }, []);

  const handleNumberFilterClose = useCallback(() => {
    setNumberFiltersAnchor(null);
  }, []);

  const handleConditionSelect = useCallback(
    (condition) => {
      setConditionType(condition);
      setFilterType('condition');
      if (actualColumnType === 'number') handleNumberFilterClose();
    },
    [actualColumnType, handleNumberFilterClose],
  );

  const clearSearch = useCallback(() => {
    setSearchTerm('');
  }, []);

  const handleLoadMore = useCallback(() => {
    setVisibleCount((prev) => prev + 200);
  }, []);

  const open = Boolean(anchorEl);
  const id = open ? 'excel-filter-popover' : undefined;

  const numberFilterOptions = useMemo(
    () => [
      { value: 'equals', label: 'Equals...' },
      { value: 'notEqual', label: 'Does Not Equal...' },
      { value: 'greaterThan', label: 'Greater Than...' },
      { value: 'greaterThanOrEqual', label: 'Greater Than Or Equal To...' },
      { value: 'lessThan', label: 'Less Than...' },
      { value: 'lessThanOrEqual', label: 'Less Than Or Equal To...' },
      { value: 'between', label: 'Between...' },
    ],
    [],
  );

  const renderConditionInput = useMemo(() => {
    if (conditionType === 'between') {
      return (
        <Box sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'center' }}>
          <TextField
            fullWidth
            size="small"
            type={actualColumnType === 'date' ? 'date' : 'number'}
            placeholder="From"
            value={conditionValue1}
            onChange={(e) => setConditionValue1(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 1,
              },
            }}
          />
          <Typography
            variant="body2"
            sx={{
              alignSelf: 'center',
              color: 'text.secondary',
              minWidth: '32px',
              textAlign: 'center',
            }}
          >
            and
          </Typography>
          <TextField
            fullWidth
            size="small"
            type={actualColumnType === 'date' ? 'date' : 'number'}
            placeholder="To"
            value={conditionValue2}
            onChange={(e) => setConditionValue2(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 1,
              },
            }}
          />
        </Box>
      );
    }

    if (conditionType && conditionType !== 'between') {
      return (
        <TextField
          fullWidth
          size="small"
          type={
            actualColumnType === 'date' ? 'date' : actualColumnType === 'number' ? 'number' : 'text'
          }
          placeholder="Value"
          value={conditionValue1}
          onChange={(e) => setConditionValue1(e.target.value)}
          sx={{
            mb: 2,
            '& .MuiOutlinedInput-root': {
              borderRadius: 1,
            },
          }}
        />
      );
    }

    return null;
  }, [conditionType, conditionValue1, conditionValue2, actualColumnType]);

  const isFilterActive = useMemo(
    () => currentFilters && currentFilters[column],
    [currentFilters, column],
  );

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          px: 1,
          py: 0.5,
          borderRadius: 1,
          transition: 'background-color 0.2s',
          '&:hover': {
            backgroundColor: alpha(theme.palette.primary.main, 0.08),
          },
          ...(isFilterActive && {
            backgroundColor: alpha(theme.palette.primary.main, 0.12),
            '&:hover': {
              backgroundColor: alpha(theme.palette.primary.main, 0.16),
            },
          }),
        }}
        onClick={handleClick}
      >
        <FilterListIcon
          fontSize="small"
          color={isFilterActive ? 'primary' : 'inherit'}
          sx={{ fontSize: '16px' }}
        />
      </Box>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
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
            width: width,
            maxHeight: maxHeight,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 2,
            boxShadow: theme.shadows[4],
            mt: 0.5,
          },
        }}
      >
        {/* Search Section */}
        <Box
          sx={{
            p: 1.5,
            borderBottom: '1px solid #e0e0e0',
            backgroundColor:
              theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#fafafa',
          }}
        >
          <TextField
            fullWidth
            placeholder="Search values"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
              endAdornment: searchTerm && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={clearSearch}>
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 1.5,
                backgroundColor: theme.palette.background.paper,
              },
            }}
          />
        </Box>

        {/* Select All & Sort Section */}
        <Box
          sx={{
            p: 1,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor:
              theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : '#f5f5f5',
          }}
        >
          <FormControlLabel
            control={
              <Checkbox
                checked={
                  selectedValues.length === filteredValues.length && filteredValues.length > 0
                }
                indeterminate={
                  selectedValues.length > 0 && selectedValues.length < filteredValues.length
                }
                onChange={handleSelectAll}
                size="small"
                disabled={filteredValues.length === 0}
              />
            }
            label="Select All"
            sx={{
              '& .MuiFormControlLabel-label': {
                fontSize: '0.875rem',
              },
            }}
          />
          <IconButton
            onClick={handleSort}
            size="small"
            title={sortDirection === 'asc' ? 'Sort Descending' : 'Sort Ascending'}
            sx={{
              borderRadius: 1,
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, 0.08),
              },
            }}
          >
            {sortDirection === 'asc' ? (
              <ArrowUpwardIcon fontSize="small" />
            ) : (
              <ArrowDownwardIcon fontSize="small" />
            )}
          </IconButton>
        </Box>

        <Divider />

        {/* Filter Content */}
        {filterType === 'value' ? (
          <Box
            sx={{
              overflowY: 'auto',
              flex: 1,
              maxHeight: 300,
              position: 'relative',
            }}
          >
            {isLoading ? (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <CircularProgress size={24} />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Loading values...
                </Typography>
              </Box>
            ) : filteredValues.length === 0 ? (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  {debouncedSearchTerm ? 'No matching values found' : 'No values available'}
                </Typography>
              </Box>
            ) : (
              <MenuList dense disablePadding>
                {filteredValues.slice(0, visibleCount).map((value, index) => (
                  <MenuItem
                    key={index}
                    onClick={() => handleToggleValue(value)}
                    sx={{
                      py: 0.75,
                      px: 1.5,
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.04),
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <Checkbox
                        checked={selectedValues.includes(value)}
                        tabIndex={-1}
                        disableRipple
                        size="small"
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={value || '(empty)'}
                      primaryTypographyProps={{
                        variant: 'body2',
                        noWrap: true,
                      }}
                    />
                  </MenuItem>
                ))}
                {filteredValues.length > visibleCount && (
                  <MenuItem onClick={handleLoadMore}>
                    <ListItemText
                      primary={`Load more (${filteredValues.length - visibleCount} remaining)`}
                      primaryTypographyProps={{
                        variant: 'body2',
                        color: 'primary',
                        textAlign: 'center',
                        fontWeight: 'medium',
                      }}
                    />
                  </MenuItem>
                )}
              </MenuList>
            )}
          </Box>
        ) : (
          <Box sx={{ p: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
              Show rows where:
            </Typography>

            <Paper
              variant="outlined"
              sx={{
                p: 1.5,
                mb: 2,
                borderRadius: 1.5,
                backgroundColor:
                  theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#fafafa',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  mb: 1,
                  flexWrap: 'wrap',
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    mr: 1,
                    fontWeight: 600,
                    color: theme.palette.primary.main,
                  }}
                >
                  {column}
                </Typography>
                <Typography variant="body2" sx={{ mx: 0.5, color: 'text.secondary' }}>
                  {conditionType === 'equals' && 'equals'}
                  {conditionType === 'notEqual' && 'does not equal'}
                  {conditionType === 'greaterThan' && 'is greater than'}
                  {conditionType === 'greaterThanOrEqual' && 'is greater than or equal to'}
                  {conditionType === 'lessThan' && 'is less than'}
                  {conditionType === 'lessThanOrEqual' && 'is less than or equal to'}
                  {conditionType === 'between' && 'is between'}
                  {conditionType === 'contains' && 'contains'}
                  {conditionType === 'doesNotContain' && 'does not contain'}
                  {conditionType === 'beginsWith' && 'begins with'}
                  {conditionType === 'endsWith' && 'ends with'}
                </Typography>
              </Box>

              {renderConditionInput}
            </Paper>
          </Box>
        )}

        <Divider />

        {/* Filter Options & Actions */}
        <Box
          sx={{
            p: 1,
            display: 'flex',
            justifyContent: 'space-between',
            backgroundColor:
              theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : '#f5f5f5',
          }}
        >
          <Box>
            {actualColumnType === 'number' && (
              <>
                <Button
                  onClick={handleNumberFiltersClick}
                  color="inherit"
                  endIcon={<KeyboardArrowRightIcon />}
                  size="small"
                  sx={{
                    textTransform: 'none',
                    fontWeight: 'normal',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.04),
                    },
                  }}
                >
                  Number Filters
                </Button>
                <Menu
                  anchorEl={numberFiltersAnchor}
                  open={Boolean(numberFiltersAnchor)}
                  onClose={handleNumberFilterClose}
                  PaperProps={{
                    sx: {
                      borderRadius: 1.5,
                      boxShadow: theme.shadows[2],
                    },
                  }}
                >
                  {numberFilterOptions.map((option) => (
                    <MenuItem
                      key={option.value}
                      onClick={() => handleConditionSelect(option.value)}
                      sx={{
                        py: 0.75,
                        px: 1.5,
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.04),
                        },
                      }}
                    >
                      {option.label}
                    </MenuItem>
                  ))}
                </Menu>
              </>
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              onClick={handleClear}
              color="inherit"
              size="small"
              sx={{
                textTransform: 'none',
                fontWeight: 'normal',
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.04),
                },
              }}
            >
              Clear
            </Button>
            <Button
              onClick={handleApply}
              variant="contained"
              color="primary"
              size="small"
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                boxShadow: 'none',
                '&:hover': {
                  boxShadow: 'none',
                },
              }}
            >
              Apply
            </Button>
          </Box>
        </Box>
      </Popover>
    </>
  );
};

export default ExcelFilter;
