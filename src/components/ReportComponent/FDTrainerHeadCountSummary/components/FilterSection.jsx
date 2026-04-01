import { Box, Grid, TextField, Autocomplete, Button, Chip } from '@mui/material';
import FilterAltIcon from '@mui/icons-material/FilterAlt';

const FilterSection = ({
  filters,
  handleFilterChange,
  ranks,
  fleetTypes,
  bases,
  trainerTypes,
  onApplyFilters,
}) => {
  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2}>
        {/* Month Year Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            fullWidth
            type="month"
            label="Month Year"
            value={filters.MonthYear || ''}
            onChange={(e) => handleFilterChange('MonthYear')(e.target.value)}
            required
            InputLabelProps={{ shrink: true }}
            sx={{
              '& .MuiOutlinedInput-root': {
                fontFamily: 'Montserrat',
              },
            }}
          />
        </Grid>

        {/* Rank Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={ranks}
            value={filters.Rank || []}
            onChange={(_, newValue) => handleFilterChange('Rank')(newValue)}
            renderInput={(params) => <TextField {...params} label="Rank" />}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  label={option}
                  {...getTagProps({ index })}
                  key={option}
                  sx={{
                    backgroundColor: '#0097A7',
                    color: 'white',
                    '& .MuiChip-deleteIcon': {
                      color: 'white',
                      '&:hover': { color: '#ff4444' },
                    },
                  }}
                />
              ))
            }
          />
        </Grid>

        {/* FleetType Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={fleetTypes}
            value={filters.FleetType || []}
            onChange={(_, newValue) => handleFilterChange('FleetType')(newValue)}
            renderInput={(params) => <TextField {...params} label="Fleet Type" />}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  label={option}
                  {...getTagProps({ index })}
                  key={option}
                  sx={{
                    backgroundColor: '#0097A7',
                    color: 'white',
                    '& .MuiChip-deleteIcon': {
                      color: 'white',
                      '&:hover': { color: '#ff4444' },
                    },
                  }}
                />
              ))
            }
          />
        </Grid>

        {/* Base Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={bases}
            value={filters.Base || []}
            onChange={(_, newValue) => handleFilterChange('Base')(newValue)}
            renderInput={(params) => <TextField {...params} label="Base" />}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  label={option}
                  {...getTagProps({ index })}
                  key={option}
                  sx={{
                    backgroundColor: '#0097A7',
                    color: 'white',
                    '& .MuiChip-deleteIcon': {
                      color: 'white',
                      '&:hover': { color: '#ff4444' },
                    },
                  }}
                />
              ))
            }
          />
        </Grid>

        {/* TrainerType Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            multiple
            options={trainerTypes}
            value={filters.TrainerType || []}
            onChange={(_, newValue) => handleFilterChange('TrainerType')(newValue)}
            renderInput={(params) => <TextField {...params} label="Trainer Type" />}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  label={option}
                  {...getTagProps({ index })}
                  key={option}
                  sx={{
                    backgroundColor: '#0097A7',
                    color: 'white',
                    '& .MuiChip-deleteIcon': {
                      color: 'white',
                      '&:hover': { color: '#ff4444' },
                    },
                  }}
                />
              ))
            }
          />
        </Grid>
      </Grid>

      {/* Apply Filters Button */}
      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          startIcon={<FilterAltIcon />}
          onClick={onApplyFilters}
          sx={{
            bgcolor: '#0097A7',
            '&:hover': {
              bgcolor: '#00838F',
            },
            fontFamily: 'Montserrat',
          }}
        >
          Apply Filters
        </Button>
      </Box>
    </Box>
  );
};

export default FilterSection;
