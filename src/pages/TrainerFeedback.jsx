// src/pages/TrainerFeedback.jsx
import { Box, Container } from "@mui/material";
import { useEffect, useState, useMemo } from "react";
import Navbar from "../components/Navbar";
import { useDispatch, useSelector } from "react-redux";
import { fetchGetTrainerFeedback } from "../app/features/TrainerFeedback/getTrainerFeedbackSlice";
import { Star } from "lucide-react";
import FeedbackLoader from "../components/Loader/FeedbackLoader";
import NoFeedbackAvailable from "../components/TrainerFeedback/NoFeedbackAvailable";
import FilterSection from "../components/TrainerFeedback/FilterSection";
import StatsCards from "../components/TrainerFeedback/StatsCards";
import FeedbackTable from "../components/TrainerFeedback/FeedbackTable";
import InstructorFeedbacksDialog from "../components/TrainerFeedback/InstructorFeedbacksDialog";

const TrainerFeedback = () => {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const [instructorFeedbacksOpen, setInstructorFeedbacksOpen] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [filters, setFilters] = useState({
    courseName: null,
    instructor: null,
    fromDate: "",
    toDate: "",
  });
   const { email } = useSelector((state) => state.auth);
  // Admin emails
  const adminEmails = [
    "shankarganeshan@airindiaexpress.com",
    "bittu.kumar@partners.airindiaexpress.com",
    "vijay.sharma@partners.airindiaexpress.com",
    "ankit.shukla2@partners.airindiaexpress.com",
    "c_aayushi.sharma@partners.airindiaexpress.com",
    "c_vishal.ojha@partners.airindiaexpress.com",
    "c_shivam.chhetri@partners.airindiaexpress.com",
    "vinay.kancheti@partners.airindiaexpress.com",
  ];

  // Get current user email from localStorage
  const [currentUserEmail, setCurrentUserEmail] = useState("");

  useEffect(() => {
    setCurrentUserEmail(email);
  }, [email]);

  const { data: trainerFeedbackData, error } = useSelector(
    (state) => state.trainerFeedback
  );

  useEffect(() => {
    setIsLoading(true);
    dispatch(fetchGetTrainerFeedback()).finally(() => {
      setIsLoading(false);
    });
  }, [dispatch]);

  const handleViewInstructorFeedbacks = (instructor) => {
    setSelectedInstructor(instructor);
    setInstructorFeedbacksOpen(true);
  };

  const handleFilterChange = (field) => (event, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateChange = (field) => (event) => {
    setFilters((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      courseName: null,
      instructor: null,
      fromDate: "",
      toDate: "",
    });
  };

  // Helper function to convert date format to YYYY-MM-DD for comparison
  const convertDateFormat = (dateStr) => {
    if (!dateStr) return null;
    const datePart = dateStr.split(" ")[0];
    return datePart; // Already in YYYY-MM-DD format
  };

  // Process API data
  const feedbackRecords = useMemo(() => {
    if (!trainerFeedbackData || !Array.isArray(trainerFeedbackData)) return [];

    const instructorMap = trainerFeedbackData.reduce((acc, item) => {
      const instructor = item.InstructorName;
      if (!instructor) return acc;

      if (!acc[instructor]) {
        acc[instructor] = {
          feedbackItems: [],
          totalRank: 0,
          totalTrainerRating: 0,
          totalTrainingRating: 0,
          count: 0,
          earliestStartTime: item.StartTime,
          latestCompletionTime: item.CompletionTime,
          email: null, // No instructor email in new data
        };
      }

      acc[instructor].feedbackItems.push(item);

      if (
        item.StartTime &&
        item.StartTime < acc[instructor].earliestStartTime
      ) {
        acc[instructor].earliestStartTime = item.StartTime;
      }
      if (
        item.CompletionTime &&
        item.CompletionTime > acc[instructor].latestCompletionTime
      ) {
        acc[instructor].latestCompletionTime = item.CompletionTime;
      }

      // Use API data directly
      const rank = parseFloat(item.Rank) || 0;
      const trainerRating = parseFloat(item.TrainerRating) || 0;
      const trainingRating = parseFloat(item.TrainingRating) || 0;

      acc[instructor].totalRank += rank;
      acc[instructor].totalTrainerRating += trainerRating;
      acc[instructor].totalTrainingRating += trainingRating;
      acc[instructor].count += 1;

      return acc;
    }, {});

    return Object.entries(instructorMap).map(([instructor, data], index) => ({
      id: index + 1,
      instructor,
      avatar: instructor
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      avgRank: data.count > 0 ? data.totalRank / data.count : 0,
      avgTrainerRating:
        data.count > 0 ? (data.totalTrainerRating / data.count).toFixed(1) : 0,
      avgTrainingRating:
        data.count > 0 ? (data.totalTrainingRating / data.count).toFixed(1) : 0,
      feedbackReceived: data.feedbackItems.length,
      location: data.feedbackItems[0]?.Location || "Unknown",
      date: data.latestCompletionTime || "N/A",
      role: data.feedbackItems[0]?.Role || "Instructor",
      course: data.feedbackItems[0]?.Course || "Unknown",
      type: data.feedbackItems[0]?.Course || "N/A",
      startTime: data.earliestStartTime,
      completionTime: data.latestCompletionTime,
      email: data.email, // null
    }));
  }, [trainerFeedbackData]);

  // Filter options
  const filterOptions = useMemo(() => {
    const courses =
      trainerFeedbackData?.map((item) => item.Course).filter(Boolean) || [];
    const instructors =
      trainerFeedbackData?.map((item) => item.InstructorName).filter(Boolean) ||
      [];
    return {
      courseName: [...new Set(courses)].sort(),
      instructor: [...new Set(instructors)].sort(),
    };
  }, [trainerFeedbackData]);

  // Filtered feedback records
  const filteredFeedbackRecords = useMemo(() => {
    return feedbackRecords.filter((record) => {
      const recordStartDateISO = convertDateFormat(record.startTime);
      const recordCompletionDateISO = convertDateFormat(record.completionTime);
      return (
        (!filters.courseName || record.course === filters.courseName) &&
        (!filters.instructor || record.instructor === filters.instructor) &&
        (!filters.fromDate || recordCompletionDateISO >= filters.fromDate) &&
        (!filters.toDate || recordStartDateISO <= filters.toDate)
      );
    });
  }, [feedbackRecords, filters]);

  // Stats data based on API
  const statsData = useMemo(() => {
    const totalCourses = new Set(
      trainerFeedbackData?.map((item) => item.Course)
    ).size;
    const totalFeedback = trainerFeedbackData?.length || 0;

    let totalTrainerRatingSum = 0;
    let trainerRatingCount = 0;
    let totalTrainingRatingSum = 0;
    let trainingRatingCount = 0;

    trainerFeedbackData?.forEach((item) => {
      const trainerRating = parseFloat(item.TrainerRating);
      const trainingRating = parseFloat(item.TrainingRating);

      if (!isNaN(trainerRating)) {
        totalTrainerRatingSum += trainerRating;
        trainerRatingCount += 1;
      }

      if (!isNaN(trainingRating)) {
        totalTrainingRatingSum += trainingRating;
        trainingRatingCount += 1;
      }
    });

    const avgTrainerRating =
      trainerRatingCount > 0
        ? (totalTrainerRatingSum / trainerRatingCount).toFixed(1)
        : 0;
    const avgTrainingRating =
      trainingRatingCount > 0
        ? (totalTrainingRatingSum / trainingRatingCount).toFixed(1)
        : 0;

    return [
      {
        title: "Total Courses",
        value: totalCourses.toString(),
        icon: <Star size={28} />,
        gradient: "linear-gradient(135deg, #f7971e 0%, #ffd200 100%)",
        progress: totalCourses * 15,
      },
      {
        title: "Total Feedback",
        value: totalFeedback.toString(),
        icon: <Star size={28} />,
        gradient: "linear-gradient(135deg, #f953c6 0%, #b91d73 100%)",
        progress: totalFeedback * 5,
      },
      {
        title: "Avg Trainer Rating",
        value: `${avgTrainerRating}/5`,
        icon: <Star size={28} />,
        gradient: "linear-gradient(135deg, #43cea2 0%, #185a9d 100%)",
        progress: avgTrainerRating * 20,
      },
      {
        title: "Avg Training Rating",
        value: `${avgTrainingRating}/5`,
        icon: <Star size={28} />,
        gradient: "linear-gradient(135deg, #f7971e 0%, #ffd200 100%)",
        progress: avgTrainingRating * 20,
      },
    ];
  }, [trainerFeedbackData]);

  // Action taken data based on API improvements field
  const actionTakenData = useMemo(() => {
    const suggestions =
      trainerFeedbackData
        ?.filter(
          (item) =>
            item.Suggestions ||
            (item.AnyImprovements && item.AnyImprovements !== "No")
        )
        .map((item) => ({
          id: item.Id,
          comment: item.Suggestions || "No comment",
          traineeName: item.TraineeName,
          course: item.Course,
          instructor: item.InstructorName,
          date: item.CompletionTime,
          status: "pending",
          action: "",
        })) || [];

    // const actions = [
    //   "Updated course syllabus with more case studies and practical examples",
    //   "Relocated classroom to a larger, more comfortable space",
    //   "Notified administration about equipment maintenance needs",
    //   "Fixed air conditioning issues in training rooms",
    //   "Provided additional training materials and resources",
    //   "Scheduled extra practice sessions for difficult topics",
    //   "Improved audio-visual equipment in training facilities",
    //   "Adjusted course schedule to allow more time for complex topics",
    //   "Added interactive elements to increase engagement",
    //   "Implemented feedback system for real-time course adjustments",
    // ];

    return suggestions.map((suggestion, index) => ({
      ...suggestion,
      action: "-",
      status:
        index % 3 === 0
          ? "pending"
          : index % 3 === 1
          ? "in-progress"
          : "completed",
    }));
  }, [trainerFeedbackData]);

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={16}
        fill={index < Math.round(rating) ? "#ffd700" : "none"}
        color={index < Math.round(rating) ? "#ffd700" : "#e0e0e0"}
        style={{
          filter:
            index < Math.round(rating)
              ? "drop-shadow(0 0 3px #ffd700)"
              : "none",
          transition: "all 0.3s ease",
        }}
      />
    ));
  };

  if (isLoading) {
    return <FeedbackLoader />;
  }

  if (error || !filteredFeedbackRecords.length) {
    return (
      <NoFeedbackAvailable error={error} onClearFilters={handleClearFilters} />
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100%",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        position: "relative",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background:
            "radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%)",
          pointerEvents: "none",
        },
      }}
    >
      <Navbar name="Trainer Feedback" />
      <Container maxWidth="xxl" sx={{ py: 3, position: "relative", zIndex: 1 }}>
        <FilterSection
          filters={filters}
          filterOptions={filterOptions}
          onFilterChange={handleFilterChange}
          onDateChange={handleDateChange}
          onClearFilters={handleClearFilters}
        />
        <StatsCards statsData={statsData} />
        <FeedbackTable
          feedbackRecords={feedbackRecords}
          filteredFeedbackRecords={filteredFeedbackRecords}
          onViewInstructorFeedbacks={handleViewInstructorFeedbacks}
          currentUserEmail={currentUserEmail}
          adminEmails={adminEmails}
          renderStars={renderStars}
        />
        <InstructorFeedbacksDialog
          open={instructorFeedbacksOpen}
          onClose={() => setInstructorFeedbacksOpen(false)}
          selectedInstructor={selectedInstructor}
          trainerFeedbackData={trainerFeedbackData}
          actionTakenData={actionTakenData}
          currentUserEmail={currentUserEmail}
          adminEmails={adminEmails}
          renderStars={renderStars}
        />
      </Container>
    </Box>
  );
};

export default TrainerFeedback;
