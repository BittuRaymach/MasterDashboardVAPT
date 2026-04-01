import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Grid,
  Card,
  CardContent,
  Toolbar,
  Container,
  TableSortLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  OutlinedInput,
  InputLabel,
  CircularProgress,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Assignment as AssignmentIcon,
  Warning as WarningIcon,
  History as HistoryIcon,
} from "@mui/icons-material";
import Swal from "sweetalert2";
import Navbar from "../components/Navbar";
import { useAuth } from "../Context/AuthUtils";
import { useDispatch, useSelector } from "react-redux";
import { fetchGetTaskAssignee } from "../app/features/TaskTracker/getTaskAssigneeSlice";
import { fetchGetTaskUserAccess } from "../app/features/TaskTracker/getTaskUserAccessSlice";
import { fetchPostAddTask } from "../app/features/TaskTracker/postAddTaskSlice";
import { fetchGetTask } from "../app/features/TaskTracker/getTaskSlice";
import { fetchUpdateTask } from "../app/features/TaskTracker/putUpdateTaskSlice";
import { fetchPostAddRemark } from "../app/features/TaskTracker/PostAddRemarkSlice";
import { fetchDeleteTask } from "../app/features/TaskTracker/deleteTaskSlice";
import { fetchUpdateStatus } from "../app/features/TaskTracker/updateStatusSlice";
import { fetchGetTaskLog } from "../app/features/TaskTracker/getTaskLogSlice"; // New import
const TaskTracker = () => {
  const dispatch = useDispatch();
  const [tasks, setTasks] = useState([]);
  const [formData, setFormData] = useState({
    taskDate: new Date().toISOString().split("T")[0],
    taskType: "",
    task: "",
    assigneeId: "",
    priority: "",
    timeline: "",
    remarks: "",
    status: "Pending",
  });
  const [editingTask, setEditingTask] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filterAssignee, setFilterAssignee] = useState("");
  const [filterTaskType, setFilterTaskType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [validationErrors, setValidationErrors] = useState({});
  const [urgentTasksDialog, setUrgentTasksDialog] = useState(false);
  const [urgentTasks, setUrgentTasks] = useState([]);
  const [hasShownUrgentDialog, setHasShownUrgentDialog] = useState(false);
  const [remarksHistoryDialog, setRemarksHistoryDialog] = useState(false);
  const [selectedTaskRemarks, setSelectedTaskRemarks] = useState([]);
  const [statsDialog, setStatsDialog] = useState({
    open: false,
    category: "",
    tasks: [],
  });
  const [isLoading, setIsLoading] = useState(false); // New loading state
  const mountedRef = useRef(false);
  // Authentication and admin access
  const { userEmail } = useAuth();
  const normalizedUserEmail = userEmail ? userEmail.toLowerCase() : "";
  const { data: taskUserAccessData } = useSelector(
    (state) => state.getTaskUserAccess
  );
  const { data: taskAssigneeData } = useSelector(
    (state) => state.getTaskAssignee
  );
  const { data: getTask } = useSelector((state) => state.getTask);
  const { data: taskLogData } = useSelector((state) => state.getTaskLog);
  const currentUser = useMemo(
    () =>
      taskUserAccessData?.find(
        (user) => user.Email.toLowerCase() === normalizedUserEmail
      ),
    [taskUserAccessData, normalizedUserEmail]
  );
  const isSuperAdmin = currentUser?.IsSuperAdmin || false;
  const isAdmin = currentUser?.IsAdmin || false;
  const isAssignee = currentUser?.IsAssignee || false;
  const canViewAll = isAdmin || isSuperAdmin;
  const canCreate = isSuperAdmin || isAdmin || isAssignee;
  const canAssignToAll = isSuperAdmin || isAdmin || isAssignee;
  const canEdit = isSuperAdmin || isAdmin;
  const canDelete = isSuperAdmin;
  const canComplete = isSuperAdmin || isAdmin;
  const userId = currentUser?.UserId || "";
  const isOwnTask = useCallback((task) => task.AssigneeId === userId, [userId]);
  const fetchId = useMemo(() => userId, [userId]);
  // const fetchId = useMemo(
  //   () => (canViewAll ? null : userId),
  //   [canViewAll, userId]
  // );
  // Helper functions
  const convertAPIToDateString = (apiDateString) => {
    if (!apiDateString) return "";
    const date = new Date(apiDateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const options = { day: "2-digit", month: "short", year: "numeric" };
    return date.toLocaleDateString("en-GB", options);
  };
  const formatDateTime = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };
  const calculateDeadline = useCallback((startDateString, timelineDays) => {
    if (!startDateString || !timelineDays) return "";
    const startDate = new Date(startDateString);
    const deadlineDate = new Date(startDate);
    deadlineDate.setDate(startDate.getDate() + Number.parseInt(timelineDays));
    return formatDate(deadlineDate.toISOString().split("T")[0]);
  }, []);
  const getCompletionPercentage = (status) => {
    const statusMap = {
      Pending: 0,
      Started: 25,
      Ongoing: 50,
      "Nearing Completion": 75,
      "No Action Required": 75,
      Completed: 100,
    };
    return statusMap[status] || 0;
  };
  const getStatusColor = (status) => {
    const colorMap = {
      Pending: "#f59e0b",
      Started: "#86efac",
      Ongoing: "#22c55e",
      "Nearing Completion": "#16a34a",
      "No Action Required": "#3b82f6",
      Completed: "#15803d",
    };
    return colorMap[status] || "#6b7280";
  };
  const getPriorityColor = (priority) => {
    const colorMap = {
      Low: "#10b981",
      Medium: "#f97316",
      High: "#ef4444",
    };
    return colorMap[priority] || "#6b7280";
  };
  const isTaskOverdue = (taskDeadline, status) => {
    if (status === "Completed") return false;
    const today = new Date();
    const deadline = new Date(taskDeadline);
    return deadline < today;
  };
  const isTaskUrgent = (timeline) => {
    return Number.parseInt(timeline) <= 1;
  };
  const parseFormattedDate = (formattedDate) => {
    if (!formattedDate) return new Date().toISOString().split("T")[0];
    // Try to parse the date using the Date object first
    const date = new Date(formattedDate);
    if (!isNaN(date.getTime())) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }
    // If that fails, try to parse it manually
    const months = {
      Jan: "01",
      Feb: "02",
      Mar: "03",
      Apr: "04",
      May: "05",
      Jun: "06",
      Jul: "07",
      Aug: "08",
      Sep: "09",
      Oct: "10",
      Nov: "11",
      Dec: "12",
    };
    // Handle format like "01 Jan 2023"
    const parts = formattedDate.split(" ");
    if (parts.length === 3) {
      const day = parts[0].replace(/[^\d]/g, ""); // Remove any non-digit characters
      const month = months[parts[1]];
      const year = parts[2];
      if (month && day && year) {
        return `${year}-${month}-${day.padStart(2, "0")}`;
      }
    }
    // If all else fails, return today's date
    return new Date().toISOString().split("T")[0];
  };
  // Fetch initial data
  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;
    dispatch(fetchGetTaskUserAccess(normalizedUserEmail));
    dispatch(fetchGetTaskAssignee());
  }, [normalizedUserEmail, dispatch]);
  // Fetch tasks when currentUser is available
  useEffect(() => {
    if (currentUser && fetchId !== undefined) {
      setIsLoading(true);
      dispatch(fetchGetTask(fetchId)).finally(() => setIsLoading(false));
    }
  }, [currentUser, fetchId, dispatch]);
  // Map API data to task structure
  useEffect(() => {
    if (getTask && Array.isArray(getTask)) {
      const mappedTasks = getTask.map((task) => ({
        id: task.TaskId,
        AssigneeId: task.AssigneeId,
        taskDate: formatDate(task.TaskDate),
        taskType: task.TaskType,
        task: task.Task,
        assignedTo: task.AssigneeName?.trim() || "",
        priority: task.Priority,
        timeline: task.Timeline.toString(),
        taskDeadline: calculateDeadline(
          convertAPIToDateString(task.TaskDate),
          task.Timeline
        ),
        status: task.Status,
        completion: getCompletionPercentage(task.Status),
        remarks: task.LatestRemark || "",
        remarksHistory: task.LatestRemark
          ? [
              {
                remark: task.LatestRemark,
                timestamp: formatDateTime(task.RemarkDate),
              },
            ]
          : [],
      }));
      setTasks(mappedTasks);
    }
  }, [getTask, calculateDeadline]);
  // Check for urgent tasks
  useEffect(() => {
    if (!hasShownUrgentDialog && tasks.length > 0) {
      const urgent = tasks.filter(
        (task) =>
          isTaskUrgent(task.timeline) &&
          task.status !== "Completed" &&
          (canViewAll || isOwnTask(task))
      );
      if (urgent.length > 0) {
        setUrgentTasks(urgent);
        setUrgentTasksDialog(true);
        setHasShownUrgentDialog(true);
      }
    }
  }, [tasks, hasShownUrgentDialog, canViewAll, isOwnTask]);
  // Set default assignee for users without full assign access
  useEffect(() => {
    if (!canAssignToAll && currentUser) {
      setFormData((prev) => ({
        ...prev,
        assigneeId: currentUser.UserId,
      }));
    }
  }, [canAssignToAll, currentUser]);
  // Get assignees based on access
  const assignees = useMemo(() => {
    const trimmedAssignees =
      taskAssigneeData?.map((user) => ({
        username: user.Username?.trim() || "",
        userId: user.UserId,
      })) || [];
    if (canAssignToAll) {
      return trimmedAssignees;
    } else {
      return currentUser
        ? [
            {
              username: currentUser.Username?.trim() || "",
              userId: currentUser.UserId,
            },
          ]
        : [];
    }
  }, [canAssignToAll, taskAssigneeData, currentUser]);
  // Dynamic filter options based on table data
  const availableTaskTypes = useMemo(() => {
    return [...new Set(tasks.map((task) => task.taskType))].filter(Boolean);
  }, [tasks]);
  const availableStatuses = useMemo(() => {
    return [...new Set(tasks.map((task) => task.status))].filter(Boolean);
  }, [tasks]);
  const availablePriorities = useMemo(() => {
    return [...new Set(tasks.map((task) => task.priority))].filter(Boolean);
  }, [tasks]);
  const availableAssigneesFilter = useMemo(() => {
    const uniqueAssignees = [
      ...new Set(tasks.map((task) => task.assignedTo)),
    ].filter(Boolean);
    return canViewAll
      ? uniqueAssignees
      : currentUser?.Username?.trim()
      ? [currentUser.Username.trim()]
      : [];
  }, [tasks, canViewAll, currentUser]);
  // Static data for dropdowns
  const taskTypes = [
    "Calender Items",
    "CAE CM Related",
    "Compliance",
    "Documentation & Records",
    "Generic",
    "IT Related",
    "Invoice/Contracts",
    "Miscellaneous",
    "Simulators",
    "Standards",
    "Training",
    "Others",
  ];
  // Static data for dropdowns
  const allStatuses = [
    "No Action Required",
    "Pending",
    "Started",
    "Ongoing",
    "Nearing Completion",
    "Completed",
  ];
  const regularUserStatuses = [
    "No Action Required",
    "Pending",
    "Started",
    "Ongoing",
    "Nearing Completion",
  ];
  const priorities = ["Low", "Medium", "High"];
  const getAvailableStatuses = () =>
    canEdit ? allStatuses : regularUserStatuses;
  // Validation functions
  const validateForm = () => {
    const errors = {};
    if (!formData.taskDate) {
      errors.taskDate = "Task date is required";
    } else {
      const date = new Date(formData.taskDate);
      if (isNaN(date.getTime())) {
        errors.taskDate = "Invalid date";
      }
    }
    if (!formData.taskType) errors.taskType = "Task type is required";
    if (!formData.task) errors.task = "Task description is required";
    if (formData.task.length > 255)
      errors.task = "Task description must be 255 characters or less";
    if (!formData.assigneeId) errors.assigneeId = "Assignee is required";
    if (!formData.priority) errors.priority = "Priority is required";
    if (!formData.timeline) errors.timeline = "Timeline is required";
    if (
      formData.timeline &&
      (Number.parseInt(formData.timeline) < 1 ||
        Number.parseInt(formData.timeline) > 365)
    ) {
      errors.timeline = "Timeline must be between 1 and 365 days";
    }
    if (formData.remarks.length > 255)
      errors.remarks = "Remarks must be 255 characters or less";
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };
  // Form handlers
  const handleInputChange = useCallback(
    (field, value) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
      // Special handling for date field
      if (field === "taskDate") {
        // Validate the date
        const date = new Date(value);
        if (isNaN(date.getTime())) {
          setValidationErrors((prev) => ({
            ...prev,
            [field]: "Invalid date",
          }));
        } else if (validationErrors[field]) {
          setValidationErrors((prev) => ({
            ...prev,
            [field]: "",
          }));
        }
      } else if (validationErrors[field]) {
        setValidationErrors((prev) => ({
          ...prev,
          [field]: "",
        }));
      }
    },
    [validationErrors]
  );
  const handleAssigneeChange = (event) => {
    const selectedUsername = event.target.value?.trim() || "";
    const selectedAssignee = assignees.find(
      (a) => a.username === selectedUsername
    );
    setFormData((prev) => ({
      ...prev,
      assigneeId: selectedAssignee ? selectedAssignee.userId : "",
    }));
  };
  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      if (editingTask) {
        if (canEdit) {
          // Ensure the date is in the correct format
          let taskDate = formData.taskDate;
          if (taskDate && !taskDate.includes("T")) {
            // If it's just a date string (YYYY-MM-DD), make sure it's valid
            const date = new Date(taskDate);
            if (!isNaN(date.getTime())) {
              taskDate = date.toISOString().split("T")[0];
            }
          }
          const taskPayload = {
            TaskId: editingTask.id,
            TaskDate: taskDate,
            TaskType: formData.taskType,
            Task: formData.task,
            AssigneeId: formData.assigneeId,
            Priority: formData.priority,
            Timeline: Number.parseInt(formData.timeline),
            Status: formData.status,
            UserId: userId,
            Remarks: formData.remarks,
          };
          await dispatch(fetchUpdateTask(taskPayload)).unwrap();
          Swal.fire({
            icon: "success",
            title: "Task Updated!",
            text: "The task has been updated successfully.",
            confirmButtonColor: "#10b981",
            timer: 2000,
            timerProgressBar: true,
          });
        } else {
          const remarkPayload = {
            TaskId: editingTask.id,
            UserId: userId,
            Remarks: formData.remarks,
          };
          await dispatch(fetchPostAddRemark(remarkPayload)).unwrap();
          Swal.fire({
            icon: "success",
            title: "Remark Added!",
            text: "Your remark has been added successfully.",
            confirmButtonColor: "#10b981",
            timer: 2000,
            timerProgressBar: true,
          });
        }
      } else {
        const taskData = {
          TaskDate: formData.taskDate,
          TaskType: formData.taskType,
          Task: formData.task,
          AssigneeId: formData.assigneeId,
          Priority: formData.priority,
          Timeline: Number.parseInt(formData.timeline),
          Status: "Pending",
          CreatedBy: userId,
          Remarks: formData.remarks,
        };
        await dispatch(fetchPostAddTask(taskData)).unwrap();
        Swal.fire({
          icon: "success",
          title: "Task Added!",
          text: "The task has been added successfully.",
          confirmButtonColor: "#10b981",
          timer: 2000,
          timerProgressBar: true,
        });
      }
      resetForm();
      dispatch(fetchGetTask(fetchId));
    } catch (error) {
      console.error("Error submitting task:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to submit task. Please try again.",
        confirmButtonColor: "#3b82f6",
      });
    } finally {
      setIsLoading(false);
    }
  };
  const resetForm = () => {
    setFormData({
      taskDate: new Date().toISOString().split("T")[0],
      taskType: "",
      task: "",
      assigneeId: canAssignToAll ? "" : userId,
      priority: "",
      timeline: "",
      remarks: "",
      status: "Pending",
    });
    setShowForm(false);
    setEditingTask(null);
    setValidationErrors({});
  };
  const handleEdit = (task) => {
    const userUsername = currentUser?.Username?.trim() || "";
    if (!canEdit && !task.assignedTo.includes(userUsername)) {
      Swal.fire({
        icon: "error",
        title: "Access Denied",
        text: "You can only edit your own tasks",
        confirmButtonColor: "#3b82f6",
        confirmButtonText: "OK",
      });
      return;
    }
    setFormData({
      taskDate: parseFormattedDate(task.taskDate),
      taskType: task.taskType,
      task: task.task,
      assigneeId: task.AssigneeId,
      priority: task.priority,
      timeline: task.timeline,
      remarks: task.remarks,
      status: task.status,
    });
    setEditingTask(task);
    setShowForm(true);
  };
  const handleDelete = async (taskId) => {
    if (!canDelete) {
      Swal.fire({
        icon: "error",
        title: "Access Denied",
        text: "Only super administrators can delete tasks",
        confirmButtonColor: "#3b82f6",
        confirmButtonText: "OK",
      });
      return;
    }
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to delete this task? This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });
    if (result.isConfirmed) {
      setIsLoading(true);
      try {
        const payload = {
          TaskId: taskId,
          UserId: userId,
        };
        await dispatch(fetchDeleteTask(payload)).unwrap();
        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: "The task has been deleted successfully.",
          confirmButtonColor: "#10b981",
          timer: 2000,
          timerProgressBar: true,
        });
        dispatch(fetchGetTask(fetchId));
      } catch (error) {
        console.error("Error deleting task:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to delete task. Please try again.",
          confirmButtonColor: "#3b82f6",
        });
      } finally {
        setIsLoading(false);
      }
    }
  };
  const handleStatusChange = async (taskId, newStatus) => {
    // Find the task to check ownership
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    if (!canEdit && !isOwnTask(task)) {
      Swal.fire({
        icon: "error",
        title: "Access Denied",
        text: "You can only update status for your own tasks",
        confirmButtonColor: "#3b82f6",
        confirmButtonText: "OK",
      });
      return;
    }

    if (newStatus === "Completed" && !canComplete) {
      Swal.fire({
        icon: "error",
        title: "Access Denied",
        text: "Only administrators or super administrators can mark tasks as completed",
        confirmButtonColor: "#3b82f6",
        confirmButtonText: "OK",
      });
      return;
    }
    if (newStatus === "Completed" && canComplete) {
      const result = await Swal.fire({
        title: "Confirm Completion",
        text: "Are you sure you want to mark this task as Completed?",
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#10b981",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Yes, mark as Completed",
        cancelButtonText: "Cancel",
      });
      if (!result.isConfirmed) return;
    }
    setIsLoading(true);
    try {
      const payload = {
        TaskId: taskId,
        UserId: userId,
        Status: newStatus,
      };
      await dispatch(fetchUpdateStatus(payload)).unwrap();
      setTasks((prev) =>
        prev.map((taskItem) =>
          taskItem.id === taskId
            ? {
                ...taskItem,
                status: newStatus,
                completion: getCompletionPercentage(newStatus),
              }
            : taskItem
        )
      );
      if (newStatus === "Completed" && canComplete) {
        Swal.fire({
          icon: "success",
          title: "Task Completed!",
          text: "The task has been marked as completed successfully.",
          confirmButtonColor: "#10b981",
          timer: 2000,
          timerProgressBar: true,
        });
      }
      dispatch(fetchGetTask(fetchId));
    } catch (error) {
      console.error("Error updating status:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to update status. Please try again.",
        confirmButtonColor: "#3b82f6",
      });
    } finally {
      setIsLoading(false);
    }
  };
  const handleRemarksHistory = async (task) => {
    setIsLoading(true);
    try {
      await dispatch(fetchGetTaskLog(task.id)).unwrap();
      const history =
        taskLogData?.map((log) => ({
          remark: `Changed ${log.DetailType} from "${log.OldValue}" to "${log.NewValue}" by ${log.ChangedBy}`,
          timestamp: formatDateTime(log.ActivityDate),
        })) || [];
      setSelectedTaskRemarks(history);
      setRemarksHistoryDialog(true);
    } catch (error) {
      console.error("Error fetching task log:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to fetch remarks history.",
        confirmButtonColor: "#3b82f6",
      });
    } finally {
      setIsLoading(false);
    }
  };
  const handleStatsDialog = (category, filteredTasks) => {
    setStatsDialog({ open: true, category, tasks: filteredTasks });
  };

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    let filteredTasks = [...tasks];

    // if (!canViewAll && currentUser) {
    //   filteredTasks = filteredTasks.filter(
    //     (task) => task.AssigneeId === currentUser.UserId
    //   );
    // }

    if (filterAssignee) {
      const selectedAssignee = assignees.find(
        (a) => a.username === filterAssignee.trim()
      );
      if (selectedAssignee) {
        filteredTasks = filteredTasks.filter(
          (task) => task.AssigneeId === selectedAssignee.userId
        );
      }
    }
    if (filterTaskType) {
      filteredTasks = filteredTasks.filter(
        (task) => task.taskType === filterTaskType
      );
    }
    if (filterStatus) {
      filteredTasks = filteredTasks.filter(
        (task) => task.status === filterStatus
      );
    }
    if (filterPriority) {
      filteredTasks = filteredTasks.filter(
        (task) => task.priority === filterPriority
      );
    }
    // Sort tasks: priority order (High > Medium > Low) with completed tasks at the end
    filteredTasks.sort((a, b) => {
      // First sort by status: completed tasks go to the end
      if (a.status === "Completed" && b.status !== "Completed") return 1;
      if (a.status !== "Completed" && b.status === "Completed") return -1;
      // Then sort by priority: High > Medium > Low
      const priorityOrder = { High: 3, Medium: 2, Low: 1 };
      const aPriority = priorityOrder[a.priority] || 0;
      const bPriority = priorityOrder[b.priority] || 0;
      if (aPriority !== bPriority) {
        return bPriority - aPriority; // Higher priority first
      }
      // Finally, apply user-selected sort configuration
      if (sortConfig.key) {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];
        if (
          sortConfig.key === "taskDate" ||
          sortConfig.key === "taskDeadline"
        ) {
          aValue = new Date(aValue);
          bValue = new Date(bValue);
        } else if (sortConfig.key === "timeline") {
          aValue = Number.parseInt(aValue);
          bValue = Number.parseInt(bValue);
        } else if (sortConfig.key === "priority") {
          const priorityOrder = { Low: 1, Medium: 2, High: 3 };
          aValue = priorityOrder[aValue];
          bValue = priorityOrder[bValue];
        }
        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
    return filteredTasks;
  }, [
    tasks,
    filterAssignee,
    filterTaskType,
    filterStatus,
    filterPriority,
    sortConfig,
    assignees,
  ]);
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };
  const stats = {
    total: filteredAndSortedTasks.length,
    pending: filteredAndSortedTasks.filter((t) => t.status === "Pending")
      .length,
    inProgress: filteredAndSortedTasks.filter((t) =>
      [
        "No Action Required",
        "Started",
        "Ongoing",
        "Nearing Completion",
      ].includes(t.status)
    ).length,
    completed: filteredAndSortedTasks.filter((t) => t.status === "Completed")
      .length,
  };
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100%",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
      }}
    >
      <Navbar name="Task Tracker" />
      <Container maxWidth="xxl" sx={{ flexGrow: 1, py: 2 }}>
        {isLoading && (
          <Box
            sx={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.8)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999,
            }}
          >
            <CircularProgress
              size={60}
              sx={{
                color: "#3b82f6",
                animation: "spin 1s linear infinite",
              }}
            />
          </Box>
        )}
        <Box sx={{ minHeight: "100%" }}>
          {/* Urgent Tasks Dialog */}
          <Dialog
            open={urgentTasksDialog}
            onClose={() => setUrgentTasksDialog(false)}
            maxWidth="md"
            fullWidth
          >
            <DialogTitle
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                bgcolor: "#dd4141ff",
                color: "#fff",
                fontWeight: 700,
                fontSize: 22,
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
                letterSpacing: 1,
              }}
            >
              <WarningIcon sx={{ color: "#fff", fontSize: 32 }} />
              HIGH ALERT: Urgent Tasks!
            </DialogTitle>
            <DialogContent sx={{ bgcolor: "#FEE2E2", p: 3 }}>
              <Typography
                variant="body1"
                sx={{
                  mb: 2,
                  color: "#B91C1C",
                  fontWeight: 600,
                  fontSize: 18,
                  textAlign: "center",
                  letterSpacing: 0.5,
                }}
              >
                The following tasks require immediate attention because the
                deadline has been reached:
              </Typography>
              <TableContainer
                sx={{ borderRadius: 2, boxShadow: 2, bgcolor: "#fff" }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#F87171" }}>
                      <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                        Task
                      </TableCell>
                      <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                        Assigned To
                      </TableCell>
                      <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                        Timeline
                      </TableCell>
                      <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                        Deadline
                      </TableCell>
                      <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                        Priority
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {urgentTasks.map((task) => (
                      <TableRow
                        key={task.id}
                        sx={{
                          bgcolor: "#FEE2E2",
                          borderLeft: "6px solid #DC2626",
                          "&:hover": { bgcolor: "#FECACA" },
                        }}
                      >
                        <TableCell sx={{ fontWeight: 600, color: "#B91C1C" }}>
                          {task.task}
                        </TableCell>
                        <TableCell sx={{ color: "#B91C1C" }}>
                          {task.assignedTo}
                        </TableCell>
                        <TableCell sx={{ color: "#B91C1C", fontWeight: 500 }}>
                          {task.timeline} day
                          {Number(task.timeline) > 1 ? "s" : ""}
                        </TableCell>
                        <TableCell sx={{ color: "#B91C1C" }}>
                          {task.taskDeadline}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={task.priority}
                            size="small"
                            sx={{
                              backgroundColor: "#EF4444",
                              color: "#fff",
                              fontWeight: 700,
                              fontSize: 14,
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </DialogContent>
            <DialogActions sx={{ bgcolor: "#FEE2E2", pb: 2 }}>
              <Button
                onClick={() => setUrgentTasksDialog(false)}
                variant="contained"
                sx={{
                  bgcolor: "#B91C1C",
                  color: "#fff",
                  fontWeight: 700,
                  px: 4,
                  "&:hover": { bgcolor: "#991B1B" },
                  borderRadius: 2,
                  boxShadow: 2,
                }}
              >
                Understood
              </Button>
            </DialogActions>
          </Dialog>
          {/* Remarks History Dialog */}
          <Dialog
            open={remarksHistoryDialog}
            onClose={() => setRemarksHistoryDialog(false)}
            maxWidth="md"
            fullWidth
          >
            <DialogTitle
              sx={{
                bgcolor: "#3b82f6",
                color: "#fff",
                fontWeight: 700,
                fontSize: 22,
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
                letterSpacing: 1,
              }}
            >
              Remarks History
            </DialogTitle>
            <DialogContent sx={{ bgcolor: "#f8fafc", p: 3 }}>
              <TableContainer
                sx={{ borderRadius: 2, boxShadow: 2, bgcolor: "#fff" }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#e0e7ef" }}>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Remark
                      </TableCell>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Date & Time
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedTaskRemarks.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={2} align="center">
                          <Typography color="textSecondary">
                            No remarks history available
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      selectedTaskRemarks.map((entry, index) => (
                        <TableRow key={index}>
                          <TableCell>{entry.remark}</TableCell>
                          <TableCell>{entry.timestamp}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </DialogContent>
            <DialogActions sx={{ bgcolor: "#f8fafc", pb: 2 }}>
              <Button
                onClick={() => setRemarksHistoryDialog(false)}
                variant="contained"
                sx={{
                  bgcolor: "#3b82f6",
                  color: "#fff",
                  fontWeight: 700,
                  px: 4,
                  "&:hover": { bgcolor: "#2563eb" },
                  borderRadius: 2,
                  boxShadow: 2,
                }}
              >
                Close
              </Button>
            </DialogActions>
          </Dialog>
          {/* Stats Dialog */}
          <Dialog
            open={statsDialog.open}
            onClose={() =>
              setStatsDialog({ open: false, category: "", tasks: [] })
            }
            maxWidth="lg"
            fullWidth
          >
            <DialogTitle
              sx={{
                bgcolor: "#3b82f6",
                color: "#fff",
                fontWeight: 700,
                fontSize: 22,
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
                letterSpacing: 1,
              }}
            >
              {statsDialog.category} Tasks
            </DialogTitle>
            <DialogContent sx={{ bgcolor: "#f8fafc", p: 3 }}>
              <TableContainer
                sx={{ borderRadius: 2, boxShadow: 2, bgcolor: "#fff" }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#e0e7ef" }}>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Task Date
                      </TableCell>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Task Type
                      </TableCell>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Task
                      </TableCell>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Assigned To
                      </TableCell>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Priority
                      </TableCell>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Timeline
                      </TableCell>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Deadline
                      </TableCell>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Status
                      </TableCell>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Progress
                      </TableCell>
                      <TableCell sx={{ color: "#374151", fontWeight: 700 }}>
                        Remarks
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {statsDialog.tasks.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} align="center">
                          <Typography color="textSecondary">
                            No tasks found for this category
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      statsDialog.tasks.map((task) => (
                        <TableRow
                          key={task.id}
                          sx={{
                            backgroundColor: isTaskOverdue(
                              task.taskDeadline,
                              task.status
                            )
                              ? "#fef2f2"
                              : `${getStatusColor(task.status)}15`,
                            borderLeft: `4px solid ${getStatusColor(
                              task.status
                            )}`,
                            "&:hover": {
                              backgroundColor: isTaskOverdue(
                                task.taskDeadline,
                                task.status
                              )
                                ? "#fee2e2"
                                : `${getStatusColor(task.status)}25`,
                            },
                          }}
                        >
                          <TableCell>{task.taskDate}</TableCell>
                          <TableCell>
                            <Chip
                              label={task.taskType}
                              size="small"
                              sx={{
                                backgroundColor: "#e0f2fe",
                                color: "#0369a1",
                                fontWeight: 500,
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography
                              variant="body2"
                              sx={{
                                wordWrap: "break-word",
                                whiteSpace: "normal",
                                lineHeight: 1.4,
                              }}
                            >
                              {task.task}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography
                              variant="body2"
                              sx={{
                                wordWrap: "break-word",
                                whiteSpace: "normal",
                                lineHeight: 1.4,
                              }}
                            >
                              {task.assignedTo}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={task.priority}
                              size="small"
                              sx={{
                                backgroundColor: `${getPriorityColor(
                                  task.priority
                                )}15`,
                                color: getPriorityColor(task.priority),
                                fontWeight: 600,
                              }}
                            />
                          </TableCell>
                          <TableCell>{task.timeline} days</TableCell>
                          <TableCell>{task.taskDeadline}</TableCell>
                          <TableCell>
                            <Chip
                              label={task.status}
                              size="small"
                              sx={{
                                backgroundColor: `${getStatusColor(
                                  task.status
                                )}15`,
                                color: getStatusColor(task.status),
                                fontWeight: 600,
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <Box
                                sx={{
                                  width: 60,
                                  height: 8,
                                  backgroundColor: "#e5e7eb",
                                  borderRadius: 4,
                                  overflow: "hidden",
                                }}
                              >
                                <Box
                                  sx={{
                                    width: `${task.completion}%`,
                                    height: "100%",
                                    backgroundColor: getStatusColor(
                                      task.status
                                    ),
                                    transition: "width 0.3s ease",
                                  }}
                                />
                              </Box>
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 500 }}
                              >
                                {task.completion}%
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography
                              variant="body2"
                              sx={{
                                wordWrap: "break-word",
                                whiteSpace: "normal",
                                lineHeight: 1.4,
                              }}
                            >
                              {task.remarks || "-"}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </DialogContent>
            <DialogActions sx={{ bgcolor: "#f8fafc", pb: 2 }}>
              <Button
                onClick={() =>
                  setStatsDialog({ open: false, category: "", tasks: [] })
                }
                variant="contained"
                sx={{
                  bgcolor: "#3b82f6",
                  color: "#fff",
                  fontWeight: 700,
                  px: 4,
                  "&:hover": { bgcolor: "#2563eb" },
                  borderRadius: 2,
                  boxShadow: 2,
                }}
              >
                Close
              </Button>
            </DialogActions>
          </Dialog>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                sx={{
                  borderRadius: 3,
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  backgroundColor: "#fff",
                  border: "2px solid #3b82f6",
                  cursor: "pointer",
                }}
                onClick={() =>
                  handleStatsDialog("Total", filteredAndSortedTasks)
                }
              >
                <CardContent>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.1)" }}
                  >
                    Total Tasks
                  </Typography>
                  <Typography
                    variant="h4"
                    color="#1e293b"
                    sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.2)" }}
                  >
                    {stats.total}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                sx={{
                  borderRadius: 3,
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  backgroundColor: "#fef3c7",
                  border: "2px solid #3b82f6",
                  cursor: "pointer",
                }}
                onClick={() =>
                  handleStatsDialog(
                    "Pending",
                    filteredAndSortedTasks.filter((t) => t.status === "Pending")
                  )
                }
              >
                <CardContent>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.1)" }}
                  >
                    Pending
                  </Typography>
                  <Typography
                    variant="h4"
                    color="#f59e0b"
                    sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.1)" }}
                  >
                    {stats.pending}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                sx={{
                  borderRadius: 3,
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  backgroundColor: "#f3f4f6",
                  border: "2px solid #3b82f6",
                  cursor: "pointer",
                }}
                onClick={() =>
                  handleStatsDialog(
                    "In Progress",
                    filteredAndSortedTasks.filter((t) =>
                      [
                        "No Action Required",
                        "Started",
                        "Ongoing",
                        "Nearing Completion",
                      ].includes(t.status)
                    )
                  )
                }
              >
                <CardContent>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.1)" }}
                  >
                    In Progress
                  </Typography>
                  <Typography
                    variant="h4"
                    color="#3b82f6"
                    sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.1)" }}
                  >
                    {stats.inProgress}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                sx={{
                  borderRadius: 3,
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  backgroundColor: "#f0fdf4",
                  border: "2px solid #3b82f6",
                  cursor: "pointer",
                }}
                onClick={() =>
                  handleStatsDialog(
                    "Completed",
                    filteredAndSortedTasks.filter(
                      (t) => t.status === "Completed"
                    )
                  )
                }
              >
                <CardContent>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.1)" }}
                  >
                    Completed
                  </Typography>
                  <Typography
                    variant="h4"
                    color="#10b981"
                    sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.1)" }}
                  >
                    {stats.completed}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
          {/* Controls */}
          <Box
            sx={{
              mb: 3,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 2,
              justifyContent: "space-between",
            }}
          >
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setShowForm(true)}
              sx={{
                borderRadius: 2,
                px: 3,
                py: 1.5,
                background: "linear-gradient(135deg, #3b82f6, #60a5fa)",
                "&:hover": {
                  background: "linear-gradient(135deg, #2563eb, #3b82f6)",
                },
                textShadow: "1px 1px 2px rgba(0,0,0,0.6)",
                border: "2px solid #3b82f6",
                minWidth: 160,
                boxShadow: 1,
              }}
              disabled={!canCreate || !normalizedUserEmail}
            >
              Add New Task
            </Button>
            <Box
              sx={{
                display: "flex",
                gap: 2,
                flexWrap: "wrap",
                alignItems: "center",
                background: "#f3f4f6",
                borderRadius: 2,
                px: 2,
                py: 1,
                boxShadow: 1,
              }}
            >
              <TextField
                select
                label="Filter by Assignee"
                value={filterAssignee}
                onChange={(e) => setFilterAssignee(e.target.value)}
                sx={{
                  minWidth: 250,
                  background: "#fff",
                  borderRadius: 2,
                  boxShadow: 0,
                }}
                size="small"
              >
                <MenuItem value="">All Assignees</MenuItem>
                {availableAssigneesFilter.map((assignee) => (
                  <MenuItem key={assignee} value={assignee}>
                    {assignee}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Filter by Task Type"
                value={filterTaskType}
                onChange={(e) => setFilterTaskType(e.target.value)}
                sx={{
                  minWidth: 250,
                  background: "#fff",
                  borderRadius: 2,
                  boxShadow: 0,
                }}
                size="small"
              >
                <MenuItem value="">All Task Types</MenuItem>
                {availableTaskTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Filter by Status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                sx={{
                  minWidth: 250,
                  background: "#fff",
                  borderRadius: 2,
                  boxShadow: 0,
                }}
                size="small"
              >
                <MenuItem value="">All Statuses</MenuItem>
                {availableStatuses.map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Filter by Priority"
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                sx={{
                  minWidth: 250,
                  background: "#fff",
                  borderRadius: 2,
                  boxShadow: 0,
                }}
                size="small"
              >
                <MenuItem value="">All Priorities</MenuItem>
                {availablePriorities.map((priority) => (
                  <MenuItem key={priority} value={priority}>
                    {priority}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          </Box>
          {/* Task Form */}
          {showForm && (
            <Paper elevation={3} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
              <Typography
                variant="h6"
                sx={{ mb: 3, color: "#1e293b", fontWeight: 600 }}
              >
                {editingTask ? "Edit Task" : "Add New Task"}
              </Typography>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 2.4 }}>
                  <TextField
                    fullWidth
                    required
                    label="Task Date"
                    type="date"
                    value={formData.taskDate}
                    onChange={(e) =>
                      handleInputChange("taskDate", e.target.value)
                    }
                    InputLabelProps={{ shrink: true }}
                    error={!!validationErrors.taskDate}
                    helperText={validationErrors.taskDate}
                    sx={{ borderRadius: 2 }}
                    disabled={editingTask && !canEdit}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 2.4 }}>
                  <TextField
                    fullWidth
                    required
                    select
                    label="Task Type"
                    value={formData.taskType}
                    onChange={(e) =>
                      handleInputChange("taskType", e.target.value)
                    }
                    error={!!validationErrors.taskType}
                    helperText={validationErrors.taskType}
                    sx={{ borderRadius: 2 }}
                    disabled={editingTask && !canEdit}
                  >
                    {taskTypes.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, md: 2.4 }}>
                  <FormControl
                    fullWidth
                    required
                    error={!!validationErrors.assigneeId}
                  >
                    <InputLabel>Assigned To</InputLabel>
                    <Select
                      value={
                        assignees.find((a) => a.userId === formData.assigneeId)
                          ?.username || ""
                      }
                      onChange={handleAssigneeChange}
                      input={<OutlinedInput label="Assigned To" />}
                      sx={{ borderRadius: 2 }}
                      disabled={editingTask && !canEdit}
                    >
                      {assignees.map((assignee) => (
                        <MenuItem
                          key={assignee.userId}
                          value={assignee.username}
                        >
                          <Typography>{assignee.username}</Typography>
                        </MenuItem>
                      ))}
                    </Select>
                    {validationErrors.assigneeId && (
                      <Typography
                        variant="caption"
                        color="error"
                        sx={{ mt: 1 }}
                      >
                        {validationErrors.assigneeId}
                      </Typography>
                    )}
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 2.4 }}>
                  <TextField
                    fullWidth
                    required
                    select
                    label="Priority"
                    value={formData.priority}
                    onChange={(e) =>
                      handleInputChange("priority", e.target.value)
                    }
                    error={!!validationErrors.priority}
                    helperText={validationErrors.priority}
                    sx={{ borderRadius: 2 }}
                    disabled={editingTask && !canEdit}
                  >
                    {priorities.map((priority) => (
                      <MenuItem key={priority} value={priority}>
                        {priority}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, md: 2.4 }}>
                  <TextField
                    fullWidth
                    required
                    label="Timeline (Days)"
                    type="number"
                    value={formData.timeline}
                    onChange={(e) =>
                      handleInputChange("timeline", e.target.value)
                    }
                    inputProps={{ min: 1, max: 365 }}
                    error={!!validationErrors.timeline}
                    helperText={validationErrors.timeline || "Max 365 days"}
                    sx={{ borderRadius: 2 }}
                    disabled={editingTask && !canEdit}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    required
                    label="Task Description"
                    multiline
                    rows={3}
                    value={formData.task}
                    onChange={(e) => handleInputChange("task", e.target.value)}
                    inputProps={{
                      maxLength: 255,
                      style: { resize: "vertical" },
                    }}
                    error={!!validationErrors.task}
                    helperText={
                      validationErrors.task ||
                      `${formData.task.length}/255 characters`
                    }
                    sx={{ borderRadius: 2 }}
                    disabled={editingTask && !canEdit}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Remarks"
                    multiline
                    rows={2}
                    value={formData.remarks}
                    onChange={(e) =>
                      handleInputChange("remarks", e.target.value)
                    }
                    inputProps={{
                      maxLength: 255,
                      style: { resize: "vertical" },
                    }}
                    error={!!validationErrors.remarks}
                    helperText={
                      validationErrors.remarks ||
                      `${formData.remarks.length}/255 characters`
                    }
                    sx={{ borderRadius: 2 }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Box sx={{ display: "flex", gap: 2 }}>
                    <Button
                      variant="contained"
                      onClick={handleSubmit}
                      sx={{
                        borderRadius: 2,
                        background: "linear-gradient(135deg, #10b981, #34d399)",
                        "&:hover": {
                          background:
                            "linear-gradient(135deg, #059669, #10b981)",
                        },
                      }}
                    >
                      {editingTask
                        ? canEdit
                          ? "Update Task"
                          : "Add Remark"
                        : "Add Task"}
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={resetForm}
                      sx={{ borderRadius: 2 }}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          )}
          {/* Tasks Table */}
          <Paper
            elevation={3}
            sx={{
              borderRadius: 3,
              border: "2px solid #3b82f6",
              background: "#f8fafc",
              mt: 2,
              maxHeight: "70vh",
              overflow: "hidden",
            }}
          >
            <Toolbar sx={{ borderBottom: "1px solid #e2e8f0", minHeight: 40 }}>
              <AssignmentIcon sx={{ mr: 2, color: "#3b82f6" }} />
              <Typography
                variant="h6"
                sx={{ flex: 1, color: "#1e293b", fontWeight: 600 }}
              >
                Task List ({filteredAndSortedTasks.length})
              </Typography>
            </Toolbar>
            <TableContainer sx={{ maxHeight: "60vh", overflow: "auto" }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#e0e7ef" }}>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        height: 36,
                        minWidth: 100,
                      }}
                    >
                      <TableSortLabel
                        active={sortConfig.key === "taskDate"}
                        direction={
                          sortConfig.key === "taskDate"
                            ? sortConfig.direction
                            : "asc"
                        }
                        onClick={() => handleSort("taskDate")}
                      >
                        Task Date
                      </TableSortLabel>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        height: 36,
                        minWidth: 120,
                      }}
                    >
                      <TableSortLabel
                        active={sortConfig.key === "taskType"}
                        direction={
                          sortConfig.key === "taskType"
                            ? sortConfig.direction
                            : "asc"
                        }
                        onClick={() => handleSort("taskType")}
                      >
                        Task Type
                      </TableSortLabel>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        height: 36,
                        minWidth: 200,
                      }}
                    >
                      Task
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        height: 36,
                        minWidth: 150,
                      }}
                    >
                      <TableSortLabel
                        active={sortConfig.key === "assignedTo"}
                        direction={
                          sortConfig.key === "assignedTo"
                            ? sortConfig.direction
                            : "asc"
                        }
                        onClick={() => handleSort("assignedTo")}
                      >
                        Assigned To
                      </TableSortLabel>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        height: 36,
                        minWidth: 100,
                      }}
                    >
                      <TableSortLabel
                        active={sortConfig.key === "priority"}
                        direction={
                          sortConfig.key === "priority"
                            ? sortConfig.direction
                            : "asc"
                        }
                        onClick={() => handleSort("priority")}
                      >
                        Priority
                      </TableSortLabel>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        height: 36,
                        minWidth: 100,
                      }}
                    >
                      <TableSortLabel
                        active={sortConfig.key === "timeline"}
                        direction={
                          sortConfig.key === "timeline"
                            ? sortConfig.direction
                            : "asc"
                        }
                        onClick={() => handleSort("timeline")}
                      >
                        Timeline
                      </TableSortLabel>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        height: 36,
                        minWidth: 100,
                      }}
                    >
                      <TableSortLabel
                        active={sortConfig.key === "taskDeadline"}
                        direction={
                          sortConfig.key === "taskDeadline"
                            ? sortConfig.direction
                            : "asc"
                        }
                        onClick={() => handleSort("taskDeadline")}
                      >
                        Deadline
                      </TableSortLabel>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        height: 36,
                        minWidth: 150,
                      }}
                    >
                      <TableSortLabel
                        active={sortConfig.key === "status"}
                        direction={
                          sortConfig.key === "status"
                            ? sortConfig.direction
                            : "asc"
                        }
                        onClick={() => handleSort("status")}
                      >
                        Status
                      </TableSortLabel>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        height: 36,
                        minWidth: 120,
                      }}
                    >
                      Progress
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        height: 36,
                        minWidth: 150,
                      }}
                    >
                      Remarks
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        height: 36,
                        minWidth: 120,
                      }}
                    >
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredAndSortedTasks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={11} align="center" sx={{ py: 2 }}>
                        <Typography color="textSecondary">
                          {filterAssignee ||
                          filterTaskType ||
                          filterStatus ||
                          filterPriority
                            ? "No tasks found for the selected filters"
                            : 'No tasks found. Click "Add New Task" to get started.'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAndSortedTasks.map((task) => {
                      const isOverdue = isTaskOverdue(
                        task.taskDeadline,
                        task.status
                      );
                      return (
                        <TableRow
                          key={task.id}
                          sx={{
                            backgroundColor: isOverdue
                              ? "#fef2f2"
                              : `${getStatusColor(task.status)}15`,
                            borderLeft: `4px solid ${getStatusColor(
                              task.status
                            )}`,
                            "&:hover": {
                              backgroundColor: isOverdue
                                ? "#fee2e2"
                                : `${getStatusColor(task.status)}25`,
                            },
                            minHeight: 48,
                            animation: isOverdue ? "blink 2s infinite" : "none",
                            "@keyframes blink": {
                              "0%, 50%": { backgroundColor: "#fef2f2" },
                              "25%, 75%": { backgroundColor: "#fee2e2" },
                            },
                          }}
                        >
                          <TableCell
                            sx={{
                              border: "1px solid #d1d5db",
                              minHeight: 48,
                              padding: "8px",
                            }}
                          >
                            {task.taskDate}
                          </TableCell>
                          <TableCell
                            sx={{
                              border: "1px solid #d1d5db",
                              minHeight: 48,
                              padding: "8px",
                            }}
                          >
                            <Chip
                              label={task.taskType}
                              size="small"
                              sx={{
                                backgroundColor: "#e0f2fe",
                                color: "#0369a1",
                                fontWeight: 500,
                              }}
                            />
                          </TableCell>
                          <TableCell
                            sx={{
                              border: "1px solid #d1d5db",
                              minHeight: 48,
                              padding: "8px",
                              maxWidth: 200,
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                wordWrap: "break-word",
                                whiteSpace: "normal",
                                lineHeight: 1.4,
                              }}
                            >
                              {task.task}
                            </Typography>
                          </TableCell>
                          <TableCell
                            sx={{
                              border: "1px solid #d1d5db",
                              minHeight: 48,
                              padding: "8px",
                              maxWidth: 150,
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                wordWrap: "break-word",
                                whiteSpace: "normal",
                                lineHeight: 1.4,
                              }}
                            >
                              {task.assignedTo}
                            </Typography>
                          </TableCell>
                          <TableCell
                            sx={{
                              border: "1px solid #d1d5db",
                              minHeight: 48,
                              padding: "8px",
                            }}
                          >
                            <Chip
                              label={task.priority}
                              size="small"
                              sx={{
                                backgroundColor: `${getPriorityColor(
                                  task.priority
                                )}15`,
                                color: getPriorityColor(task.priority),
                                fontWeight: 600,
                              }}
                            />
                          </TableCell>
                          <TableCell
                            sx={{
                              border: "1px solid #d1d5db",
                              minHeight: 48,
                              padding: "8px",
                            }}
                          >
                            {task.timeline} days
                          </TableCell>
                          <TableCell
                            sx={{
                              border: "1px solid #d1d5db",
                              minHeight: 48,
                              padding: "8px",
                            }}
                          >
                            {task.taskDeadline}
                          </TableCell>
                          <TableCell
                            sx={{
                              border: "1px solid #d1d5db",
                              minHeight: 48,
                              padding: "8px",
                            }}
                          >
                            <FormControl size="small" fullWidth>
                              <Select
                                value={task.status}
                                onChange={(e) =>
                                  handleStatusChange(task.id, e.target.value)
                                }
                                sx={{
                                  borderRadius: 2,
                                  backgroundColor: `${getStatusColor(
                                    task.status
                                  )}15`,
                                  color: getStatusColor(task.status),
                                  fontWeight: 500,
                                  height: 32,
                                }}
                              >
                                {getAvailableStatuses().map((status) => (
                                  <MenuItem key={status} value={status}>
                                    {status}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </TableCell>
                          <TableCell
                            sx={{
                              border: "1px solid #d1d5db",
                              minHeight: 48,
                              padding: "8px",
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <Box
                                sx={{
                                  width: 60,
                                  height: 8,
                                  backgroundColor: "#e5e7eb",
                                  borderRadius: 4,
                                  overflow: "hidden",
                                }}
                              >
                                <Box
                                  sx={{
                                    width: `${task.completion}%`,
                                    height: "100%",
                                    backgroundColor: getStatusColor(
                                      task.status
                                    ),
                                    transition: "width 0.3s ease",
                                  }}
                                />
                              </Box>
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 500 }}
                              >
                                {task.completion}%
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell
                            sx={{
                              border: "1px solid #d1d5db",
                              minHeight: 48,
                              padding: "8px",
                              maxWidth: 150,
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                wordWrap: "break-word",
                                whiteSpace: "normal",
                                lineHeight: 1.4,
                              }}
                            >
                              {task.remarks || "-"}
                            </Typography>
                          </TableCell>
                          <TableCell
                            sx={{
                              border: "1px solid #d1d5db",
                              minHeight: 48,
                              padding: "8px",
                            }}
                          >
                            <Box sx={{ display: "flex", gap: 1 }}>
                              <IconButton
                                size="small"
                                onClick={() => handleEdit(task)}
                                sx={{ color: "#3b82f6" }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                              {canDelete && (
                                <IconButton
                                  size="small"
                                  onClick={() => handleDelete(task.id)}
                                  sx={{ color: "#ef4444" }}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              )}
                              <IconButton
                                size="small"
                                onClick={() => handleRemarksHistory(task)}
                                sx={{ color: "#10b981" }}
                              >
                                <HistoryIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};
export default TaskTracker;
