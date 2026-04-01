import {
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from '@mui/material';
import { X } from 'lucide-react';
import { useFilters } from "../../../Context/FilterContext";

const CrewDetailDialog = ({ open, onClose, crew }) => {
  const { filters } = useFilters();
  if (!crew) return null;

  // Filter disruption history based on filters (Mock logic)
  const filteredHistory = (crew.disruptionsHistory || []).filter(d => {
    if (filters.dateRange === 'today' && !d.date.includes('Jan')) return false; // Mock
    return true;
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      sx={{
        '& .MuiPaper-root': {
          bgcolor: '#11151e',
          color: '#e0e0e0',
          border: '1px solid #1e2a38',
          borderRadius: 3,
        },
      }}
    >
      <DialogTitle sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        pb: 1,
        borderBottom: '1px solid #1e2a38',
        py: 2,
        px: 3
      }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: '#fff' }}>
          {crew?.id} - {crew?.fullName}
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{
            color: '#aaa',
            '&:hover': {
              color: '#fff',
              backgroundColor: '#1e2a38'
            }
          }}
        >
          <X size={20} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ py: 3, px: 3 }}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 3 }} >
            <Typography variant="subtitle2" color="#aaa" sx={{ fontSize: '0.8rem', mb: 0.5 }}>
              Base
            </Typography>
            <Typography sx={{ color: '#fff', fontWeight: 500 }}>{crew.base}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }} >
            <Typography variant="subtitle2" color="#aaa" sx={{ fontSize: '0.8rem', mb: 0.5 }}>
              Rank
            </Typography>
            <Typography sx={{ color: '#fff', fontWeight: 500 }}>{crew.rank}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }} >
            <Typography variant="subtitle2" color="#aaa" sx={{ fontSize: '0.8rem', mb: 0.5 }}>
              Crew Type
            </Typography>
            <Typography sx={{ color: '#fff', fontWeight: 500 }}>{crew.crewType}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }} >
            <Typography variant="subtitle2" color="#aaa" sx={{ fontSize: '0.8rem', mb: 0.5 }}>
              Stability
            </Typography>
            <Typography sx={{
              color: crew.stabilityDetail < 70 ? '#f44336' : '#ff9800',
              fontWeight: 600,
              fontSize: '1.1rem'
            }}>
              {crew.stabilityDetail}%
            </Typography>
          </Grid>
        </Grid>

        <Typography variant="subtitle1" sx={{
          mb: 2,
          color: '#ff9800',
          fontWeight: 600,
          fontSize: '1rem'
        }}>
          Recent Disruptions
        </Typography>

        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            bgcolor: 'transparent',
            border: '1px solid #1e2a38',
            borderRadius: 1,
            overflow: 'hidden'
          }}
        >
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: '#1e2a38' }}>
                <TableCell sx={{
                  color: '#aaa',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  borderBottom: '1px solid #2a3a4a',
                  py: 1.5
                }}>
                  Date
                </TableCell>
                <TableCell sx={{
                  color: '#aaa',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  borderBottom: '1px solid #2a3a4a',
                  py: 1.5
                }}>
                  Type
                </TableCell>
                <TableCell sx={{
                  color: '#aaa',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  borderBottom: '1px solid #2a3a4a',
                  py: 1.5
                }}>
                  Original Duty
                </TableCell>
                <TableCell sx={{
                  color: '#aaa',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  borderBottom: '1px solid #2a3a4a',
                  py: 1.5
                }}>
                  Actual Duty
                </TableCell>
                <TableCell sx={{
                  color: '#aaa',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  borderBottom: '1px solid #2a3a4a',
                  py: 1.5
                }}>
                  Reason
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredHistory.map((d, i) => (
                <TableRow
                  key={i}
                  sx={{
                    '&:last-child td': { border: 0 },
                    '&:hover': {
                      backgroundColor: '#1a2332',
                    }
                  }}
                >
                  <TableCell sx={{
                    color: '#e0e0e0',
                    borderBottom: '1px solid #2a3a4a',
                    py: 1.5
                  }}>
                    {d.date}
                  </TableCell>
                  <TableCell sx={{
                    color: '#e0e0e0',
                    borderBottom: '1px solid #2a3a4a',
                    py: 1.5
                  }}>
                    {d.type}
                  </TableCell>
                  <TableCell sx={{
                    color: '#e0e0e0',
                    borderBottom: '1px solid #2a3a4a',
                    py: 1.5
                  }}>
                    {d.original}
                  </TableCell>
                  <TableCell sx={{
                    color: '#e0e0e0',
                    borderBottom: '1px solid #2a3a4a',
                    py: 1.5
                  }}>
                    {d.actual}
                  </TableCell>
                  <TableCell sx={{
                    color: '#e0e0e0',
                    borderBottom: '1px solid #2a3a4a',
                    py: 1.5
                  }}>
                    {d.reason}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
    </Dialog>
  );
};

export default CrewDetailDialog;