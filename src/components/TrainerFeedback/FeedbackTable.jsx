// src/components/FeedbackTable.jsx
import {
  Card,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Box,
  Avatar,
  Typography,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Slide } from "@mui/material";
import { Eye, User } from "lucide-react";

const FeedbackTable = ({
  feedbackRecords,
  filteredFeedbackRecords,
  onViewInstructorFeedbacks,
  currentUserEmail,
  adminEmails,
  renderStars,
}) => {
  // Check if user can view feedback for a specific instructor
  const canViewFeedback = (instructorEmail) => {
    // Admin can view all feedbacks
    if (adminEmails.includes(currentUserEmail)) {
      return true;
    }

    // Non-admin can only view their own feedback (but since email is null, this won't match)
    return currentUserEmail === instructorEmail;
  };

  // Check if current user is an admin
  const isAdmin = adminEmails.includes(currentUserEmail);

  return (
    <Slide in direction="up" timeout={1200}>
      <Card
        sx={{
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(20px)",
          borderRadius: 4,
          overflow: "hidden",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
        }}
      >
        <Box
          sx={{
            p: 1,
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 0.5 }}>
            Training Feedback Records
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            Showing {filteredFeedbackRecords.length} of {feedbackRecords.length}{" "}
            records • Real-time updates
          </Typography>
        </Box>
        <TableContainer sx={{ maxHeight: 460 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow
                sx={{
                  background:
                    "linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)",
                  "& th": {
                    padding: "8px",
                    fontSize: "0.85rem",
                    lineHeight: 1.2,
                  },
                }}
              >
                <TableCell
                  sx={{ fontWeight: "bold", color: "#2d3748", width: 80 }}
                  align="center"
                >
                  S.NO.
                </TableCell>
                <TableCell sx={{ fontWeight: "bold", color: "#2d3748" }}>
                  INSTRUCTOR
                </TableCell>
                {/* Conditionally render Rank column header only for admins */}
                {isAdmin && (
                  <TableCell
                    align="center"
                    sx={{ fontWeight: "bold", color: "#2d3748" }}
                  >
                    RANK
                  </TableCell>
                )}
                <TableCell
                  align="center"
                  sx={{ fontWeight: "bold", color: "#2d3748" }}
                >
                  TRAINING RATING
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ fontWeight: "bold", color: "#2d3748" }}
                >
                  TRAINER RATING
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ fontWeight: "bold", color: "#2d3748" }}
                >
                  FEEDBACK COUNT
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ fontWeight: "bold", color: "#2d3748" }}
                >
                  ACTIONS
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredFeedbackRecords.map((record, index) => (
                <TableRow
                  key={record.id}
                  sx={{
                    "&:hover": {
                      background:
                        "linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)",
                      transform: "scaleY(1.01)",
                    },
                    transition: "all 0.3s ease",
                    "& td": {
                      padding: "6px",
                      fontSize: "0.8rem",
                    },
                  }}
                >
                  <TableCell align="center">
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      {index + 1}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          mr: 1.5,
                          background:
                            "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                          fontWeight: "bold",
                          fontSize: "0.8rem",
                        }}
                      >
                        <User />
                      </Avatar>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: "bold", color: "#2d3748" }}
                      >
                        {record.instructor}
                      </Typography>
                    </Box>
                  </TableCell>
                  {/* Conditionally render Rank column data only for admins */}
                  {isAdmin && (
                    <TableCell align="center">
                      <Chip
                        label={parseFloat(record.avgRank).toFixed(1)} // Format to 1 decimal places
                        sx={{
                          background:
                            "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                          color: "white",
                          fontWeight: "bold",
                          fontSize: "0.75rem",
                          height: 24,
                        }}
                      />
                    </TableCell>
                  )}
                  <TableCell align="center">
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        gap: 0.3,
                      }}
                    >
                      {renderStars(record.avgTrainingRating)}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        gap: 0.3,
                      }}
                    >
                      {renderStars(record.avgTrainerRating)}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ textAlign: "center" }}>
                      <Chip
                        label={record.feedbackReceived}
                        sx={{
                          background:
                            "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
                          color: "white",
                          fontWeight: "bold",
                          fontSize: "0.75rem",
                          height: 24,
                          mb: 0.5,
                        }}
                      />
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                      {canViewFeedback(record.email) && (
                        <Tooltip title="View Feedback">
                          <IconButton
                            onClick={() =>
                              onViewInstructorFeedbacks(record.instructor)
                            }
                            sx={{
                              background:
                                "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                              color: "white",
                              "&:hover": {
                                transform: "scale(1.1)",
                                boxShadow:
                                  "0 6px 20px rgba(102, 126, 234, 0.4)",
                              },
                              padding: "4px",
                            }}
                          >
                            <Eye size={16} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Slide>
  );
};

export default FeedbackTable;