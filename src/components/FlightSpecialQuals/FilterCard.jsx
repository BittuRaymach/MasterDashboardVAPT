// FilterCard.js
import styled from '@emotion/styled';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Autocomplete,
  TextField,
  Chip,
  Button,
  ButtonGroup,
} from '@mui/material';
import { RotateCcw } from 'lucide-react';
import { useCallback } from 'react';
const ResetButton = styled(Button)(() => ({
  borderRadius: '10px',
  textTransform: 'none',
  fontWeight: '600',
  padding: '4px 16px',
  border: '2px solid #10b981',
  color: '#10b981',
  backgroundColor: 'transparent',
  fontFamily: 'Montserrat',
  '&:hover': {
    backgroundColor: '#10b981',
    color: '#ffffff',
  },
}));
const LegalityToggle = styled(ButtonGroup)(() => ({
  borderRadius: '10px',
  overflow: 'hidden',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  '& .MuiButton-root': {
    borderRadius: '10px',
    padding: '6px 16px',
    fontSize: '0.875rem',
    fontWeight: '500',
    textTransform: 'none',
    border: 'none',
    fontFamily: 'Montserrat',
  },
}));
const renderTags = (tagValue, getTagProps) => {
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
};
const FilterCard = ({
  loadDate,
  handleFilterChange,
  filters,
  handleResetFilters,
  filterOptions,
  handleLegalityChange,
}) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [yyyy, mm, dd] = dateStr.split('-');
    return `${dd}-${mm}-${yyyy}`;
  };
  // Simplified reset handler
  const handleResetClick = useCallback(() => {
    handleResetFilters();
  }, [handleResetFilters]);
  // Optimized legality change handler
  const handleLegalityClick = useCallback(
    (value) => {
      handleLegalityChange(value);
    },
    [handleLegalityChange],
  );
  // Ensure filterOptions and nested properties exist before accessing them
  const safeFilterOptions = filterOptions || { availability: {} };
  const safeAvailability = safeFilterOptions.availability || {};
  // Ensure station options are always an array and properly formatted
  const stationOptions = Array.isArray(safeAvailability.station)
    ? safeAvailability.station.filter((station) => station && station.trim() !== '')
    : [];
  return (
    <Card sx={{ mb: 1, boxShadow: 4, borderRadius: 3 }}>
      <CardContent sx={{ p: 1.5, mb: -2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <Grid container sx={{ width: '100%', justifyContent: 'space-between' }}>
            <Grid size={{ xs:12, sm:1.8 }}>
              <Autocomplete
                multiple
                options={safeAvailability.flightNumber || []}
                value={filters.flightNumber || []}
                onChange={handleFilterChange('flightNumber')}
                renderTags={renderTags}
                size="small"
                sx={{ minWidth: 150 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Flight Number"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '10px',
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
            <Grid size={{ xs:12, sm:1.8 }}>
              <Autocomplete
                multiple
                options={stationOptions}
                value={filters.station || []}
                onChange={handleFilterChange('station')}
                renderTags={renderTags}
                size="small"
                sx={{ minWidth: 150 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="From/To"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '10px',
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
            <Grid size={{ xs:12, sm:1.8 }}>
              <Autocomplete
                multiple
                options={safeAvailability.fleet || []}
                value={filters.fleet || []}
                onChange={handleFilterChange('fleet')}
                renderTags={renderTags}
                size="small"
                sx={{ minWidth: 150 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Fleet"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '10px',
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
            <Grid size={{ xs:12, sm:1.8 }}>
              <Autocomplete
                multiple
                options={safeAvailability.flightType || []}
                value={filters.flightType || []}
                onChange={handleFilterChange('flightType')}
                renderTags={renderTags}
                size="small"
                sx={{ minWidth: 150 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Flight Type"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '10px',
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
            <Grid size={{ xs:12, sm:1.8 }}>
              <Autocomplete
                multiple
                options={safeAvailability.date || []}
                value={filters.date || []}
                onChange={handleFilterChange('date')}
                getOptionLabel={formatDate}
                renderTags={(tagValue, getTagProps) =>
                  renderTags(tagValue.map(formatDate), getTagProps)
                }
                size="small"
                sx={{ minWidth: 150 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Date"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '10px',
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
            <Grid size={{ xs:12, sm:1.5 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                }}
              >
                <LegalityToggle>
                  <Button
                    variant={filters.legality === 'all' ? 'contained' : 'outlined'}
                    onClick={() => handleLegalityClick('all')}
                    sx={{
                      backgroundColor: filters.legality === 'all' ? '#6b7280' : 'transparent',
                      color: filters.legality === 'all' ? 'white' : '#6b7280',
                      borderColor: '#6b7280',
                      transition: 'all 0.2s ease-in-out',
                    }}
                  >
                    All
                  </Button>
                  <Button
                    variant={filters.legality === 'legal' ? 'contained' : 'outlined'}
                    onClick={() => handleLegalityClick('legal')}
                    sx={{
                      backgroundColor: filters.legality === 'legal' ? '#10b981' : 'transparent',
                      color: filters.legality === 'legal' ? 'white' : '#10b981',
                      borderColor: '#10b981',
                      transition: 'all 0.2s ease-in-out',
                    }}
                  >
                    Valid
                  </Button>
                  <Button
                    variant={filters.legality === 'illegal' ? 'contained' : 'outlined'}
                    onClick={() => handleLegalityClick('illegal')}
                    sx={{
                      backgroundColor: filters.legality === 'illegal' ? '#ef4444' : 'transparent',
                      color: filters.legality === 'illegal' ? 'white' : '#ef4444',
                      borderColor: '#ef4444',
                      transition: 'all 0.2s ease-in-out',
                    }}
                  >
                    Invalid
                  </Button>
                </LegalityToggle>
              </Box>
            </Grid>
            <Grid size={{ xs:12, sm:0.8 }}>
              <ResetButton
                startIcon={<RotateCcw size={16} />}
                onClick={handleResetClick}
              >
                Reset
              </ResetButton>
            </Grid>
          </Grid>
        </Box>
        {loadDate && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', mt: 1, textAlign: 'right' }}
          >
            Last updated: {new Date(loadDate).toLocaleString()}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};
export default FilterCard;