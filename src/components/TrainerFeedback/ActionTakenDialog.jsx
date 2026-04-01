// src/components/ActionTakenDialog.jsx
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  Box, 
  Typography, 
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Avatar,
  Select,
  MenuItem,
  FormControl,
  Chip
} from '@mui/material';
import { 
  CheckCircle, 
  X, 
  AlertCircle, 
  Clock, 
} from 'lucide-react';
import { useState, useEffect } from 'react';

const ActionTakenDialog = ({ 
  open, 
  onClose, 
  actionDataByStatus,
  getStatusIcon,
  getStatusColor
}) => {
  // Combine all feedback data into a single array
  const allFeedbackData = [
    ...actionDataByStatus.pending.map(item => ({ ...item, status: 'pending' })),
    ...actionDataByStatus['in-progress'].map(item => ({ ...item, status: 'in-progress' })),
    ...actionDataByStatus.completed.map(item => ({ ...item, status: 'completed' }))
  ];

  // State to track the status of each feedback item
  const [feedbackStatus, setFeedbackStatus] = useState({});
  
  // Initialize feedback status
  useEffect(() => {
    const initialStatus = {};
    allFeedbackData.forEach(item => {
      initialStatus[item.id] = item.status;
    });
    setFeedbackStatus(initialStatus);
  }, [allFeedbackData]);

  const handleStatusChange = (id, newStatus) => {
    setFeedbackStatus(prev => ({
      ...prev,
      [id]: newStatus
    }));
    
    // In a real app, this would update the backend
    console.log(`Updating feedback ${id} to status: ${newStatus}`);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(20px)",
        },
      }}
    >
      <DialogTitle
        sx={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <CheckCircle size={24} />
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
            Feedback Actions Tracker
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{ color: "white" }}
        >
          <X size={20} />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 3 }}>
        <Typography variant="body2" sx={{ color: "#4a5568", mb: 2 }}>
          This tracker shows how feedback from trainees is being addressed by the training team.
          Each suggestion is paired with a corresponding action to ensure continuous improvement.
        </Typography>
        
        <TableContainer component={Paper} sx={{ maxHeight: 500, border: '1px solid #e0e0e0', borderRadius: 2 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow sx={{ background: "linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)" }}>
                <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', borderBottom: '2px solid #e0e0e0', width: '50%' }}>
                  Feedback Details
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', borderBottom: '2px solid #e0e0e0', width: '50%' }}>
                  Action & Status
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {allFeedbackData.map((item) => (
                <TableRow 
                  key={item.id} 
                  sx={{ 
                    '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.02)' },
                    borderBottom: '1px solid #e0e0e0'
                  }}
                >
                  {/* Left column - Feedback details */}
                  <TableCell sx={{ borderRight: '1px solid #e0e0e0', verticalAlign: 'top', py: 2 }}>
                    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                      <Avatar sx={{ 
                        bgcolor: getStatusColor(feedbackStatus[item.id] || item.status),
                        width: 40,
                        height: 40,
                        flexShrink: 0
                      }}>
                        {getStatusIcon(feedbackStatus[item.id] || item.status)}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                            {item.traineeName}
                          </Typography>
                          <Typography variant="caption" sx={{ color: "#718096" }}>
                            {item.date?.split(" ")[0]}
                          </Typography>
                        </Box>
                        
                        <Typography variant="body2" sx={{ color: "#4a5568", mt: 1 }}>
                          {item.comment}
                        </Typography>
                        
                        <Box sx={{ mt: 1.5, display: "flex", gap: 1 }}>
                          <Chip 
                            size="small" 
                            label={item.course} 
                            variant="outlined" 
                            sx={{ fontSize: '0.75rem' }}
                          />
                          <Chip 
                            size="small" 
                            label={item.instructor} 
                            variant="outlined" 
                            sx={{ fontSize: '0.75rem' }}
                          />
                        </Box>
                      </Box>
                    </Box>
                  </TableCell>
                  
                  {/* Right column - Status dropdown and action details */}
                  <TableCell sx={{ verticalAlign: 'top', py: 2 }}>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: "bold", mb: 1 }}>
                          Status
                        </Typography>
                        <FormControl fullWidth size="small">
                          <Select
                            value={feedbackStatus[item.id] || item.status}
                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                            sx={{
                              '& .MuiSelect-select': {
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                py: 1
                              }
                            }}
                          >
                            <MenuItem value="pending" sx={{ color: '#f953c6' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AlertCircle size={16} />
                                Pending
                              </Box>
                            </MenuItem>
                            <MenuItem value="in-progress" sx={{ color: '#f59e0b' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Clock size={16} />
                                In Progress
                              </Box>
                            </MenuItem>
                            <MenuItem value="completed" sx={{ color: '#43cea2' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <CheckCircle size={16} />
                                Completed
                              </Box>
                            </MenuItem>
                          </Select>
                        </FormControl>
                      </Box>
                      
                      <Box sx={{ borderBottom: '1px solid #e0e0e0', pb: 1.5 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: "bold", mb: 1 }}>
                          Action Taken
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#4a5568" }}>
                          {item.action}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ mt: 1 }}>
                        {feedbackStatus[item.id] === "completed" && (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <CheckCircle size={14} color="#43cea2" />
                            <Typography variant="caption" sx={{ color: "#43cea2" }}>
                              Resolved on {new Date().toLocaleDateString()}
                            </Typography>
                          </Box>
                        )}
                        {feedbackStatus[item.id] === "in-progress" && (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <Clock size={14} color="#f59e0b" />
                            <Typography variant="caption" sx={{ color: "#f59e0b" }}>
                              Expected completion: {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                            </Typography>
                          </Box>
                        )}
                        {feedbackStatus[item.id] === "pending" && (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <AlertCircle size={14} color="#f953c6" />
                            <Typography variant="caption" sx={{ color: "#f953c6" }}>
                              Scheduled for review
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Box>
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

export default ActionTakenDialog;