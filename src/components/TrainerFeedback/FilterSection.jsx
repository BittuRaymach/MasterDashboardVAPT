// src/components/FilterSection.jsx
import { Box, Card, Autocomplete, TextField, Button, Grid } from '@mui/material';
import { Filter } from 'lucide-react';
import { Zoom } from '@mui/material';

const FilterSection = ({
  filters,
  filterOptions,
  onFilterChange,
  onDateChange,
  onClearFilters,
  // onActionTakenOpen
}) => {
  return (
    <Zoom in timeout={800}>
      <Card
        sx={{
          mb: 3,
          p: 3,
          background: 'rgba(245, 245, 255, 0.98)',
          backdropFilter: 'blur(20px)',
          borderRadius: 4,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          border: '1px solid rgba(102, 126, 234, 0.2)',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 12px 40px rgba(102, 126, 234, 0.18)',
          },
        }}
      >
        <Grid
          container
          alignItems="center"
          spacing={2}
          wrap="wrap"
          sx={{ justifyContent: 'space-between' }}
        >
          <Grid>
            <Box
              sx={{
                p: 1,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Filter size={20} />
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 7, md: 8, lg: 8, xl: 8 }}>
            <Grid container spacing={2} alignItems="center" justifyContent="center" wrap="wrap">
              <Grid>
                <Autocomplete
                  options={filterOptions.courseName}
                  value={filters.courseName}
                  onChange={onFilterChange('courseName')}
                  sx={{ minWidth: 270 }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Course Name"
                      size="small"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 3,
                          color: '#185a9d',
                          '&:hover': {
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#43cea2',
                            },
                          },
                        },
                      }}
                    />
                  )}
                />
              </Grid>
              <Grid>
                <Autocomplete
                  options={filterOptions.instructor}
                  value={filters.instructor}
                  onChange={onFilterChange('instructor')}
                  sx={{ minWidth: 270 }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Instructor"
                      size="small"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 3,
                          color: '#185a9d',
                          '&:hover': {
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#43cea2',
                            },
                          },
                        },
                      }}
                    />
                  )}
                />
              </Grid>
              <Grid>
                <TextField
                  size="small"
                  label="From Date"
                  type="date"
                  value={filters.fromDate}
                  onChange={onDateChange('fromDate')}
                  InputLabelProps={{
                    shrink: true,
                    style: { color: '#185a9d' },
                  }}
                  sx={{
                    minWidth: 300,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      color: '#185a9d',
                      '&:hover': {
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#43cea2',
                        },
                      },
                    },
                  }}
                />
              </Grid>
              <Grid>
                <TextField
                  size="small"
                  label="To Date"
                  type="date"
                  value={filters.toDate}
                  onChange={onDateChange('toDate')}
                  InputLabelProps={{
                    shrink: true,
                    style: { color: '#185a9d' },
                  }}
                  sx={{
                    minWidth: 300,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      color: '#185a9d',
                      '&:hover': {
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#43cea2',
                        },
                      },
                    },
                  }}
                />
              </Grid>
            </Grid>
          </Grid>

          <Grid>
            <Button
              variant="outlined"
              onClick={onClearFilters}
              sx={{
                textTransform: 'none',
                borderRadius: 3,
                px: 3,
                borderColor: '#43cea2',
                color: '#185a9d',
                '&:hover': {
                  background: 'rgba(67, 206, 162, 0.08)',
                  transform: 'scale(1.05)',
                },
                ml: 2,
              }}
            >
              Clear All
            </Button>
          </Grid>
        </Grid>
      </Card>
    </Zoom>
  );
};

export default FilterSection;
