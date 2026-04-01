// src/components/InstructorFeedbacksDialog.jsx
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  TableContainer, 
  Table, 
  TableHead, 
  TableRow, 
  TableCell, 
  TableBody, 
  Paper, 
  Box, 
  Typography, 
  IconButton,
  Tabs,
  Tab,
  FormControl,
  Select,
  MenuItem,
  TextField,
  Button,
  Alert,
  Snackbar
} from '@mui/material';
import { User, X, Mail, Send, CheckCircle } from 'lucide-react';
import { useState } from 'react';

const InstructorFeedbacksDialog = ({ 
  open, 
  onClose, 
  selectedInstructor, 
  trainerFeedbackData,
  actionTakenData,
  renderStars
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [actionStatus, setActionStatus] = useState({});
  const [remarks, setRemarks] = useState({});
  const [loading, setLoading] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  // Filter feedback data for the selected instructor
  const instructorFeedbackData = trainerFeedbackData?.filter(
    (item) => item.InstructorName === selectedInstructor
  ) || [];
  
  // Filter action data for the selected instructor
  const instructorActionData = actionTakenData?.filter(
    (item) => item.instructor === selectedInstructor
  ) || [];
  
  // Group action data by status
  const pendingActions = instructorActionData.filter(item => item.status === 'pending');
  const actionTakenActions = instructorActionData.filter(item => item.status !== 'pending');
  
  // Initialize action status and remarks
  instructorActionData.forEach(action => {
    if (!actionStatus[action.id]) {
      actionStatus[action.id] = action.status;
    }
    if (!remarks[action.id]) {
      remarks[action.id] = '';
    }
  });
  
  const handleStatusChange = (actionId, newStatus) => {
    setActionStatus(prev => ({
      ...prev,
      [actionId]: newStatus
    }));
  };
  
  const handleRemarkChange = (actionId, value) => {
    // Limit to 200 words
    const words = value.trim().split(/\s+/);
    if (words.length <= 200) {
      setRemarks(prev => ({
        ...prev,
        [actionId]: value
      }));
    }
  };
  
  const handleSubmit = async (actionId) => {
    const status = actionStatus[actionId];
    const remark = remarks[actionId];
    
    // Validation
    if (!status || status === 'pending') {
      setSnackbar({
        open: true,
        message: 'Please select a valid status',
        severity: 'error'
      });
      return;
    }
    
    if (!remark || remark.trim() === '') {
      setSnackbar({
        open: true,
        message: 'Please enter a remark',
        severity: 'error'
      });
      return;
    }
    
    setLoading(prev => ({ ...prev, [actionId]: true }));
    
    try {
      const response = await fetch('https://uatstatmachapi.airindiaexpress.com/aix/updateTrainerFbStatus', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Id: parseInt(actionId),
          Remark: remark,
          Status: status === 'action-taken' ? 'Completed' : status
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update status');
      }
      
      setSnackbar({
        open: true,
        message: 'Status updated successfully!',
        severity: 'success'
      });
      
      // Update the local state to reflect the change
      setActionStatus(prev => ({
        ...prev,
        [actionId]: 'completed'
      }));
      
      // After successful submission, you might want to refresh the data or update the UI
      // For now, we'll just show a success message
      
    } catch (error) {
      console.error('Error updating status:', error);
      setSnackbar({
        open: true,
        message: 'Failed to update status. Please try again.',
        severity: 'error'
      });
    } finally {
      setLoading(prev => ({ ...prev, [actionId]: false }));
    }
  };
  
  const handleEmailClick = (traineeName) => {
    // Create mailto link
    const mailtoLink = `mailto:?to=${encodeURIComponent(traineeName)}&cc=shankarganeshan@airindiaexpress.com&subject=Regarding Training Feedback`;
    
    // Open email client
    window.location.href = mailtoLink;
  };
  
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };
  
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };
  
  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="xl"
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
            background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <User size={24} />
            <Typography variant="h6" sx={{ fontWeight: "bold" }}>
              Feedbacks for {selectedInstructor}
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
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange} 
            sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab label="Feedback Details" />
            <Tab label="Pending Action" />
            <Tab label="Action Taken" />
          </Tabs>
          
          {activeTab === 0 && (
            <TableContainer component={Paper} sx={{ maxHeight: 500, border: '1px solid #e0e0e0', borderRadius: 2 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow sx={{ background: "linear-gradient(135deg, rgba(79, 172, 254, 0.1) 0%, rgba(0, 242, 254, 0.1) 100%)" }}>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '5%' }}>S.NO.</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '20%' }}>Trainee Name</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '15%' }}>Role</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '10%' }}>Batch No.</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '20%' }}>Type of Course</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '30%' }}>Avg. Rating</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {instructorFeedbackData.map((item, index) => {
                    const ratingFields = [
                      "Rating_Course",
                      "Rating_CourseMaterial",
                      "Rating_Overall",
                      "Rating_TrainerAttitude",
                      "Rating_TrainerKnowledge",
                    ];
                    let sum = 0;
                    let count = 0;
                    ratingFields.forEach((field) => {
                      const value = parseFloat(item[field]);
                      if (!isNaN(value)) {
                        sum += value;
                        count++;
                      }
                    });
                    const avgRating = count > 0 ? (sum / count).toFixed(1) : "N/A";
                    return (
                      <TableRow key={index} sx={{ '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.02)' } }}>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>{index + 1}</TableCell>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>{item.TraineeName}</TableCell>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>{item.Role}</TableCell>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>{item.Batch || "N/A"}</TableCell>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>{item.Course}</TableCell>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            {avgRating !== "N/A" && (
                              <>
                                {renderStars(parseFloat(avgRating))}
                                <Typography variant="body2" sx={{ ml: 1 }}>
                                  {avgRating}
                                </Typography>
                              </>
                            )}
                            {avgRating === "N/A" && "N/A"}
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          
          {activeTab === 1 && (
            <TableContainer component={Paper} sx={{ maxHeight: 500, border: '1px solid #e0e0e0', borderRadius: 2 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow sx={{ background: "linear-gradient(135deg, rgba(79, 172, 254, 0.1) 0%, rgba(0, 242, 254, 0.1) 100%)" }}>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '5%' }}>S.NO.</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '25%' }}>Feedback</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '10%' }}>Trainee</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '5%' }}>Course</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '10%' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '25%' }}>Remark</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '15%' }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingActions.map((action, index) => {
                    const currentStatus = actionStatus[action.id] || action.status;
                    const currentRemark = remarks[action.id] || '';
                    const isFormValid = currentStatus && currentStatus !== 'pending' && currentRemark.trim() !== '';
                    
                    return (
                      <TableRow key={action.id} sx={{ '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.02)' } }}>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>{index + 1}</TableCell>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>{action.comment}</TableCell>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>{action.traineeName}</TableCell>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>{action.course}</TableCell>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>
                          <FormControl size="small" fullWidth>
                            <Select
                              value={currentStatus}
                              onChange={(e) => handleStatusChange(action.id, e.target.value)}
                            >
                              <MenuItem value="pending">Pending</MenuItem>
                              <MenuItem value="action-taken">Action Taken</MenuItem>
                            </Select>
                          </FormControl>
                        </TableCell>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>
                          <TextField
                            multiline
                            rows={2}
                            value={currentRemark}
                            onChange={(e) => handleRemarkChange(action.id, e.target.value)}
                            placeholder="Add remarks (max 200 words)"
                            variant="outlined"
                            size="small"
                            fullWidth
                            inputProps={{ maxLength: 1000 }} // Approximate 200 words
                            helperText={`${currentRemark.trim().split(/\s+/).filter(Boolean).length}/200 words`}
                          />
                        </TableCell>
                        <TableCell sx={{ border: '1px solid #e0e0e0' }}>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            {isFormValid && (
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={loading[action.id] ? <></> : <Send size={16} />}
                                onClick={() => handleSubmit(action.id)}
                                disabled={loading[action.id]}
                                sx={{
                                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                  "&:hover": {
                                    background: "linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)",
                                  },
                                }}
                              >
                                {loading[action.id] ? 'Submitting...' : 'Submit'}
                              </Button>
                            )}
                            <IconButton
                              onClick={() => handleEmailClick(action.traineeName)}
                              sx={{
                                background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                                color: "white",
                                "&:hover": {
                                  transform: "scale(1.1)",
                                  boxShadow: "0 6px 20px rgba(245, 87, 108, 0.4)",
                                },
                              }}
                            >
                              <Mail size={16} />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {pendingActions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ border: '1px solid #e0e0e0' }}>
                        <Typography variant="body2" sx={{ py: 2 }}>
                          No pending actions found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          
          {activeTab === 2 && (
            <TableContainer component={Paper} sx={{ maxHeight: 500, border: '1px solid #e0e0e0', borderRadius: 2 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow sx={{ background: "linear-gradient(135deg, rgba(79, 172, 254, 0.1) 0%, rgba(0, 242, 254, 0.1) 100%)" }}>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '5%' }}>S.NO.</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '30%' }}>Feedback</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '15%' }}>Trainee</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '15%' }}>Course</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#2d3748', border: '1px solid #e0e0e0', width: '35%' }}>Action Taken</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {actionTakenActions.map((action, index) => (
                    <TableRow key={action.id} sx={{ '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.02)' } }}>
                      <TableCell sx={{ border: '1px solid #e0e0e0' }}>{index + 1}</TableCell>
                      <TableCell sx={{ border: '1px solid #e0e0e0' }}>{action.comment}</TableCell>
                      <TableCell sx={{ border: '1px solid #e0e0e0' }}>{action.traineeName}</TableCell>
                      <TableCell sx={{ border: '1px solid #e0e0e0' }}>{action.course}</TableCell>
                      <TableCell sx={{ border: '1px solid #e0e0e0' }}>{action.action}</TableCell>
                    </TableRow>
                  ))}
                  {actionTakenActions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ border: '1px solid #e0e0e0' }}>
                        <Typography variant="body2" sx={{ py: 2 }}>
                          No actions taken yet
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
      </Dialog>
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
          icon={snackbar.severity === 'success' ? <CheckCircle size={20} /> : undefined}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default InstructorFeedbacksDialog;