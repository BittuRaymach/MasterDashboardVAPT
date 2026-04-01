// import { useEffect, useMemo, useState } from 'react';
// import {
//   Box,
//   Grid,
//   Paper,
//   Button,
//   TextField,
//   Container,
//   Typography,
//   Autocomplete,
//   Skeleton,
//   CircularProgress,
//   Chip,
//   Select,
//   MenuItem,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
// } from '@mui/material';
// import { toast } from 'react-toastify';
// import Navbar from '../components/Navbar';
// import { ExportToExcel } from '../components/ExportComponent';
// import { useAuth } from '../Context/AuthUtils';
// import Swal from 'sweetalert2';
// import { aixApi } from '../app/services/api';

// const DataRequestPage = () => {
//   const { userAccessData, userEmail, requestedData, isLoading } = useAuth();
//   const [loading, setLoading] = useState(false);
//   const [responseData, setResponseData] = useState([]);

//   // Validation error states
//   const [departmentError, setDepartmentError] = useState('');
//   const [remarkError, setRemarkError] = useState('');

//   const [formData, setFormData] = useState({
//     requestedBy: '',
//     crewType: null,
//     dataType: null,
//     department: '',
//     remark: '',
//   });

//   // Department: only letters and spaces
//   const handleDepartmentChange = (e) => {
//     const value = e.target.value;
//     // Allowed: a-z A-Z space
//     const regex = /^[a-zA-Z\s]*$/;

//     if (regex.test(value)) {
//       setDepartmentError('');
//       setFormData((prev) => ({ ...prev, department: value }));
//     } else {
//       setDepartmentError('Only letters and spaces are allowed');
//     }
//   };

//   // Remark: letters, numbers, space + , . ? ' "
//   const handleRemarkChange = (e) => {
//     const value = e.target.value;
//     // Allowed: alphanumeric + space + , . ? ' "
//     const regex = /^[a-zA-Z0-9\s,.'"?]*$/;

//     if (regex.test(value)) {
//       setRemarkError('');
//       setFormData((prev) => ({ ...prev, remark: value }));
//     } else {
//       // setRemarkError('Only letters, numbers, spaces and , . ? \' " allowed');
//       setRemarkError(
//   "Only letters, numbers, spaces, and symbols like comma, fullstop, question mark, single quote, and double quote are allowed."
// );
//     }
//   };

//   // Form validation
//   const isFormValid = useMemo(() => {
//     return (
//       formData.requestedBy.trim() !== '' &&
//       formData.crewType !== null &&
//       formData.dataType !== null &&
//       formData.department.trim() !== '' &&
//       departmentError === '' &&
//       remarkError === ''
//     );
//   }, [formData, departmentError, remarkError]);

//   useEffect(() => {
//     if (userEmail) {
//       setFormData((prev) => ({ ...prev, requestedBy: userEmail }));
//     }
//   }, [userEmail]);

//   useEffect(() => {
//     if (requestedData) {
//       setResponseData(requestedData);
//     }
//   }, [requestedData]);

//   const handleSubmit = async () => {
//     const payload = {
//       RequestedBy: formData.requestedBy,
//       CrewType: formData.crewType?.name || '',
//       DataType: formData.dataType?.name || '',
//       Department: formData.department,
//       Remark: formData.remark,
//     };

//     setLoading(true);
//     try {
//       await aixApi.post(`/insertUserRequest`, payload);
//       toast.success('Data request submitted successfully!');
//       setFormData({
//         requestedBy: formData.requestedBy,
//         crewType: null,
//         dataType: null,
//         department: '',
//         remark: '',
//       });
//       setDepartmentError('');
//       setRemarkError('');
//     } catch (error) {
//       console.error('Error submitting request: ', error.message);
//       toast.error('Failed to submit request.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const isActive = userAccessData?.[0]?.is_active === true;
//   const isActiveSuperAdmin = userAccessData?.[0]?.is_superadmin === true;
//   const adminDashboards = useMemo(() => {
//     if (Array.isArray(userAccessData) && userAccessData[0]?.admin_dashboards) {
//       return userAccessData[0].admin_dashboards.split(',').map((item) => item.trim());
//     }
//     return [];
//   }, [userAccessData]);
//   const showStatusButton = isActive && adminDashboards.includes('DataRequest');

//   const handleStatusUpdate = async (row, newStatus) => {
//     if (newStatus === 'Done') {
//       const result = await Swal.fire({
//         title: 'Are you sure?',
//         text: 'Do you want to mark this request as completed?',
//         icon: 'warning',
//         showCancelButton: true,
//         confirmButtonColor: '#3085d6',
//         cancelButtonColor: '#d33',
//         confirmButtonText: 'Yes, complete it!',
//       });

//       if (result.isConfirmed) {
//         const payload = {
//           RequestID: row.id,
//         };
//         try {
//           await aixApi.put(`/updateRequestStatus`, payload);
//           toast.success('Status updated successfully!');
//           setResponseData((prev) => {
//             if (!prev?.RequestList) return prev;
//             return {
//               ...prev,
//               RequestList: prev.RequestList.map((item) =>
//                 item.RequestID === row?.id ? { ...item, Status: 'Done' } : item,
//               ),
//             };
//           });
//           window.location.reload();
//         } catch (error) {
//           console.error('Error updating status: ', error.message);
//           toast.error('Failed to update status!');
//         }
//       }
//     }
//   };

//   const styles = useMemo(
//     () => ({
//       tableHeader: {
//         display: 'flex',
//         alignItems: 'center',
//         mb: 2,
//       },
//       headerText: {
//         fontWeight: 600,
//         color: '#c71b27ff',
//         mr: 2,
//         fontFamily: 'Montserrat',
//         lineHeight: 1.4,
//       },
//       headerLine: {
//         flexGrow: 1,
//         height: 3,
//         background: 'linear-gradient(to right, #c71b27ff, transparent)',
//       },
//       blinkingText: {
//         color: 'red',
//         animation: 'blink 1s infinite',
//         fontWeight: 'bold',
//         fontFamily: 'Montserrat',
//         lineHeight: 1.4,
//       },
//       completedText: {
//         color: 'green',
//         fontWeight: 'bold',
//         fontFamily: 'Montserrat',
//         lineHeight: 1.4,
//       },
//       tableCell: {
//         fontFamily: 'Montserrat',
//         fontSize: '0.8rem',
//         padding: '4px 6px',
//         fontWeight: 'medium',
//         border: '1px solid rgba(0, 0, 0, 0.12)',
//         whiteSpace: 'nowrap',
//         overflow: 'hidden',
//         textOverflow: 'ellipsis',
//         lineHeight: 1.4,
//       },
//       remarkCell: {
//         fontFamily: 'Montserrat',
//         fontSize: '0.8rem',
//         fontWeight: 'medium',
//         padding: '4px 6px',
//         border: '1px solid rgba(0, 0, 0, 0.12)',
//         whiteSpace: 'pre-wrap',
//         wordBreak: 'break-word',
//         maxWidth: '300px',
//         lineHeight: 1.4,
//       },
//       tableHeaderCell: {
//         fontFamily: 'Montserrat',
//         fontWeight: 'bold',
//         backgroundColor: '#c71b27ff',
//         color: 'white',
//         fontSize: '0.75rem',
//         padding: '4px 6px',
//         border: '1px solid rgba(0, 0, 0, 0.12)',
//         whiteSpace: 'nowrap',
//         overflow: 'hidden',
//         textOverflow: 'ellipsis',
//         lineHeight: 1.4,
//       },
//       tableContainer: {
//         width: '100%',
//         overflowX: 'hidden',
//       },
//       table: {
//         width: '100%',
//         tableLayout: 'fixed',
//       },
//     }),
//     [],
//   );

//   const columns = useMemo(() => {
//     const baseColumns = [
//       {
//         field: 'requestedBy',
//         headerName: 'Requested By',
//         width: '12%',
//       },
//       {
//         field: 'dateTime',
//         headerName: 'Date & Time',
//         width: '7%',
//       },
//       {
//         field: 'crewType',
//         headerName: 'CrewType',
//         width: '5%',
//       },
//       {
//         field: 'dataType',
//         headerName: 'DataType',
//         width: '6%',
//       },
//       {
//         field: 'department',
//         headerName: 'Department',
//         width: '8%',
//       },
//       {
//         field: 'remark',
//         headerName: 'Remark',
//         width: '35%',
//         isRemark: true,
//       },
//     ];

//     if (showStatusButton) {
//       baseColumns.push({
//         field: 'status',
//         headerName: 'Status',
//         width: '10%',
//       });
//     }
//     return baseColumns;
//   }, [showStatusButton]);

//   const rows = useMemo(() => {
//     if (!responseData?.RequestList) return [];

//     const sorted = [...responseData.RequestList].sort(
//       (a, b) => new Date(b.RequestAt) - new Date(a.RequestAt),
//     );

//     return sorted.map((item) => ({
//       id: item.RequestID,
//       requestedBy: item.RequestedBy,
//       dateTime: item.RequestAt,
//       crewType: item.CrewType,
//       dataType: item.DataType,
//       department: item.Department,
//       remark: item.Remark || '-',
//       status: item.Status,
//     }));
//   }, [responseData]);

//   const pendingCount = useMemo(() => {
//     return rows.filter((row) => row.status === 'Pending').length;
//   }, [rows]);

//   const completedCount = useMemo(() => {
//     return rows.filter((row) => row.status === 'Done').length;
//   }, [rows]);

//   const TableSkeleton = () => (
//     <Box sx={{ width: '100%', height: '100%', overflow: 'hidden' }}>
//       <Box
//         sx={{
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'space-between',
//           mb: 3,
//         }}
//       >
//         <Skeleton variant="text" width={250} height={45} />
//         <Skeleton variant="rectangular" width={120} height={35} sx={{ borderRadius: 1 }} />
//       </Box>
//       <Box sx={{ height: 'calc(100% - 80px)', overflowY: 'auto' }}>
//         <Box sx={{ display: 'flex', mb: 1 }}>
//           {Array.from({ length: showStatusButton ? 7 : 6 }).map((_, index) => (
//             <Skeleton
//               key={index}
//               variant="rectangular"
//               width={`${100 / (showStatusButton ? 7 : 6)}%`}
//               height={32}
//               sx={{ mx: 0.5, borderRadius: 1 }}
//             />
//           ))}
//         </Box>
//         {Array.from({ length: 8 }).map((_, rowIndex) => (
//           <Box key={rowIndex} sx={{ display: 'flex', mb: 1 }}>
//             {Array.from({ length: showStatusButton ? 7 : 6 }).map((_, colIndex) => (
//               <Skeleton
//                 key={colIndex}
//                 variant="text"
//                 width={`${100 / (showStatusButton ? 7 : 6)}%`}
//                 height={24}
//                 sx={{ mx: 0.5 }}
//               />
//             ))}
//           </Box>
//         ))}
//       </Box>
//     </Box>
//   );

//   return (
//     <Box
//       sx={{
//         display: 'flex',
//         flexDirection: 'column',
//         minHeight: '100vh',
//         bgcolor: '#f5f5f5',
//       }}
//     >
//       <style>
//         {`
//           @keyframes blink {
//             0% { opacity: 1; }
//             50% { opacity: 0.5; }
//             100% { opacity: 1; }
//           }
//           .remark-field .MuiInputBase-input {
//             font-family: 'Montserrat', sans-serif;
//             white-space: normal;
//           }
//         `}
//       </style>
//       <Navbar name="Data Request" />
//       <Box sx={{ flex: 1, overflow: 'auto', bgcolor: '#f5f5f5' }}>
//         <Container
//           maxWidth="xxl"
//           sx={{
//             py: { xs: 2, md: 3 },
//             px: { xs: 1, md: 3 },
//             height: '100%',
//           }}
//         >
//           {isActiveSuperAdmin && (
//             <Paper
//               elevation={0}
//               sx={{
//                 p: 5,
//                 mt: 3,
//                 width: '100%',
//                 borderRadius: 5,
//                 border: '2px solid #E0E0E0',
//               }}
//             >
//               <Typography
//                 variant="h4"
//                 fontFamily="Montserrat"
//                 textTransform="uppercase"
//                 color="#c71b27ff"
//                 textAlign="center"
//                 fontWeight="bold"
//                 gutterBottom
//               >
//                 Please enter your request below
//               </Typography>

//               <Box sx={{ height: 6, bgcolor: '#c71b27ff', borderRadius: 5, mb: 4 }} />

//               <Box
//                 sx={{
//                   width: '100%',
//                   display: 'flex',
//                   flexDirection: 'column',
//                   justifyContent: 'center',
//                   alignItems: 'center',
//                 }}
//               >
//                 <Grid spacing={3}>
//                   <Grid container spacing={4}>
//                     <Grid size={{ xs: 12, md: 6 }}>
//                       <TextField
//                         disabled
//                         required
//                         fullWidth
//                         type="email"
//                         label="Requested By"
//                         value={formData.requestedBy}
//                         sx={{
//                           minWidth: 500,
//                           backgroundColor: '#f6f7fb',
//                           borderRadius: '10px',
//                           '& .MuiInputBase-input': {
//                             fontFamily: 'Montserrat',
//                           },
//                         }}
//                       />
//                     </Grid>

//                     <Grid size={{ xs: 12, md: 6 }}>
//                       <TextField
//                         required
//                         label="Department"
//                         value={formData.department}
//                         onChange={handleDepartmentChange}
//                         error={!!departmentError}
//                         helperText={departmentError || ' '}
//                         sx={{
//                           minWidth: 500,
//                           backgroundColor: '#f6f7fb',
//                           borderRadius: '10px',
//                           '& .MuiInputBase-input': {
//                             fontFamily: 'Montserrat',
//                           },
//                         }}
//                       />
//                     </Grid>
//                   </Grid>

//                   <Grid container spacing={4} sx={{ my: 4 }}>
//                     <Grid size={{ xs: 12, md: 6 }}>
//                       <Autocomplete
//                         disablePortal
//                         value={formData.crewType}
//                         getOptionLabel={(option) => option?.name || ''}
//                         sx={{
//                           minWidth: 500,
//                           backgroundColor: '#f6f7fb',
//                           borderRadius: '10px',
//                           '& .MuiInputBase-input': {
//                             fontFamily: 'Montserrat',
//                           },
//                         }}
//                         onChange={(_, newValue) =>
//                           setFormData((prev) => ({
//                             ...prev,
//                             crewType: newValue,
//                           }))
//                         }
//                         renderInput={(params) => (
//                           <TextField {...params} label="Crew Type" required />
//                         )}
//                         options={[
//                           { name: 'All', key: 'all' },
//                           { name: 'Cabin Crew', key: 'cabin_crew' },
//                           { name: 'Cockpit', key: 'cockpit' },
//                         ]}
//                       />
//                     </Grid>

//                     <Grid size={{ xs: 12, md: 6 }}>
//                       <Autocomplete
//                         disablePortal
//                         value={formData.dataType}
//                         getOptionLabel={(option) => option?.name || ''}
//                         sx={{
//                           minWidth: 500,
//                           backgroundColor: '#f6f7fb',
//                           borderRadius: '10px',
//                           '& .MuiInputBase-input': {
//                             fontFamily: 'Montserrat',
//                           },
//                         }}
//                         onChange={(_, newValue) =>
//                           setFormData((prev) => ({
//                             ...prev,
//                             dataType: newValue,
//                           }))
//                         }
//                         renderInput={(params) => (
//                           <TextField {...params} label="Data Type" required />
//                         )}
//                         options={[
//                           { name: 'Roster', key: 'roster' },
//                           { name: 'Pilots Log Book', key: 'pilots_log_book' },
//                           { name: 'Training', key: 'training' },
//                           { name: 'Leaves', key: 'leaves' },
//                           { name: 'Others', key: 'others' },
//                         ]}
//                       />
//                     </Grid>
//                   </Grid>

//                   <Grid container spacing={4}>
//                     <Grid size={{ xs: 12 }}>
//                       <TextField
//                         rows={8}
//                         multiline
//                         fullWidth
//                         label="Remark"
//                         value={formData.remark}
//                         className="remark-field"
//                         onChange={handleRemarkChange}
//                         error={!!remarkError}
//                         helperText={remarkError || `${formData.remark.length}/1024 characters`}
//                         inputProps={{ maxLength: 1024 }}
//                         sx={{
//                           borderRadius: 2,
//                           '& .MuiInputBase-input': {
//                             fontFamily: 'Montserrat',
//                           },
//                         }}
//                       />
//                     </Grid>
//                   </Grid>
//                 </Grid>

//                 <Button
//                   variant="contained"
//                   onClick={handleSubmit}
//                   disabled={!isFormValid || loading}
//                   sx={{
//                     px: 6,
//                     py: 2,
//                     mt: 4,
//                     borderRadius: 3,
//                     backgroundColor: '#c71b27ff',
//                     '&:hover': { backgroundColor: '#FF8C00' },
//                     fontFamily: 'Montserrat',
//                     '&.Mui-disabled': {
//                       backgroundColor: 'rgba(255, 99, 34, 0.5)',
//                       color: '#fff',
//                     },
//                   }}
//                 >
//                   {loading ? <CircularProgress size={24} color="inherit" /> : 'Submit'}
//                 </Button>
//               </Box>
//             </Paper>
//           )}

//           <Paper
//             sx={{
//               p: { xs: 2, md: 3 },
//               mt: 3,
//               borderRadius: 2,
//               boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
//               border: '1px solid #e0e0e0',
//               bgcolor: 'white',
//             }}
//           >
//             {isLoading || loading ? (
//               <TableSkeleton />
//             ) : (
//               <>
//                 <Box sx={styles.tableHeader}>
//                   <Typography variant="h5" fontFamily="Montserrat" sx={styles.headerText}>
//                     Data Requests
//                   </Typography>
//                   <Box sx={styles.headerLine} />
//                   <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                     <Chip
//                       label={`Pending: ${pendingCount}`}
//                       color="error"
//                       sx={{ fontWeight: 'bold', fontFamily: 'Montserrat' }}
//                     />
//                     <Chip
//                       label={`Completed: ${completedCount}`}
//                       color="success"
//                       sx={{ fontWeight: 'bold', fontFamily: 'Montserrat' }}
//                     />
//                     <ExportToExcel
//                       apiData={rows}
//                       columnDefs={columns}
//                       fileName={`StatMach_Data_Requests`}
//                     />
//                   </Box>
//                 </Box>
//                 <Box sx={{ maxHeight: 700, overflow: 'auto' }}>
//                   <TableContainer sx={styles.tableContainer}>
//                     <Table stickyHeader sx={styles.table}>
//                       <TableHead>
//                         <TableRow>
//                           {columns.map((column) => (
//                             <TableCell
//                               key={column.field}
//                               sx={styles.tableHeaderCell}
//                               style={{ width: column.width }}
//                             >
//                               {column.headerName}
//                             </TableCell>
//                           ))}
//                         </TableRow>
//                       </TableHead>
//                       <TableBody>
//                         {rows.map((row, index) => (
//                           <TableRow
//                             key={row.id}
//                             sx={{
//                               backgroundColor:
//                                 index % 2 === 0
//                                   ? 'rgba(255, 224, 224, 0.8)'
//                                   : 'rgba(224, 255, 255, 0.8)',
//                             }}
//                           >
//                             {columns.map((column) => (
//                               <TableCell
//                                 key={`${row.id}-${column.field}`}
//                                 sx={column.isRemark ? styles.remarkCell : styles.tableCell}
//                                 title={row[column.field]}
//                               >
//                                 {column.field === 'status' ? (
//                                   row.status === 'Done' ? (
//                                     <Typography sx={styles.completedText}>Completed</Typography>
//                                   ) : (
//                                     <Box
//                                       sx={{
//                                         display: 'flex',
//                                         alignItems: 'center',
//                                       }}
//                                     >
//                                       <Typography sx={styles.blinkingText}>Pending</Typography>
//                                       <Select
//                                         value={row.status}
//                                         onChange={(e) => handleStatusUpdate(row, e.target.value)}
//                                         size="small"
//                                         sx={{
//                                           minWidth: 60,
//                                           ml: 1,
//                                           fontFamily: 'Montserrat',
//                                         }}
//                                       >
//                                         <MenuItem value="Pending" sx={{ fontFamily: 'Montserrat' }}>
//                                           Pending
//                                         </MenuItem>
//                                         <MenuItem value="Done" sx={{ fontFamily: 'Montserrat' }}>
//                                           Completed
//                                         </MenuItem>
//                                       </Select>
//                                     </Box>
//                                   )
//                                 ) : (
//                                   row[column.field]
//                                 )}
//                               </TableCell>
//                             ))}
//                           </TableRow>
//                         ))}
//                       </TableBody>
//                     </Table>
//                   </TableContainer>
//                 </Box>
//               </>
//             )}
//           </Paper>
//         </Container>
//       </Box>
//     </Box>
//   );
// };

// export default DataRequestPage;

import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Button,
  TextField,
  Container,
  Typography,
  Autocomplete,
  Skeleton,
  CircularProgress,
  Chip,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import { ExportToExcel } from "../components/ExportComponent";
import { useAuth } from "../Context/AuthUtils";
import Swal from "sweetalert2";
import { aixApi } from "../app/services/api";

const DataRequestPage = () => {
  const { userAccessData, userEmail, requestedData, isLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState([]);

  // Separate local states for smooth typing
  const [department, setDepartment] = useState("");
  const [remark, setRemark] = useState("");
  const [departmentError, setDepartmentError] = useState("");
  const [remarkError, setRemarkError] = useState("");

  const [formData, setFormData] = useState({
    crewType: null,
    dataType: null,
  });

  // Department validation
  const handleDepartmentChange = (e) => {
    const value = e.target.value;
    if (/^[a-zA-Z\s]*$/.test(value)) {
      setDepartmentError("");
      setDepartment(value);
    } else {
      setDepartmentError("Only letters and spaces are allowed");
    }
  };
  const regex = /^[a-zA-Z0-9\s,.'"?]*$/;
  // Remark validation
  const handleRemarkChange = (e) => {
    const value = e.target.value;
    if (regex.test(value)) {
      setRemarkError("");
      setRemark(value);
    } else {
      // setRemarkError("Only letters, numbers, spaces and , . ? ' \" allowed");
      setRemarkError(
        "Only comma (,), question mark (?), single quote (') and fullstop (.) are allowed.",
      );
    }
  };

  const isFormValid = useMemo(() => {
    return (
      userEmail?.trim() &&
      formData.crewType !== null &&
      formData.dataType !== null &&
      department.trim() !== "" &&
      departmentError === "" &&
      remarkError === ""
    );
  }, [
    userEmail,
    formData.crewType,
    formData.dataType,
    department,
    departmentError,
    remarkError,
  ]);

  useEffect(() => {
    if (requestedData) {
      setResponseData(requestedData);
    }
  }, [requestedData]);

  const handleSubmit = async () => {
    const payload = {
      RequestedBy: userEmail || "",
      CrewType: formData.crewType?.name || "",
      DataType: formData.dataType?.name || "",
      Department: department.trim(),
      Remark: remark.trim(),
    };

    setLoading(true);
    try {
      await aixApi.post(`/insertUserRequest`, payload);
      toast.success("Data request submitted successfully!");

      // Reset form
      setDepartment("");
      setRemark("");
      setDepartmentError("");
      setRemarkError("");
      setFormData({ crewType: null, dataType: null });
    } catch (error) {
      console.error("Error submitting request: ", error.message);
      toast.error("Failed to submit request.");
    } finally {
      setLoading(false);
    }
  };

  const isActive = userAccessData?.[0]?.is_active === true;
  const isActiveSuperAdmin = userAccessData?.[0]?.is_superadmin === true;
  const adminDashboards = useMemo(() => {
    if (Array.isArray(userAccessData) && userAccessData[0]?.admin_dashboards) {
      return userAccessData[0].admin_dashboards
        .split(",")
        .map((item) => item.trim());
    }
    return [];
  }, [userAccessData]);
  const showStatusButton = isActive && adminDashboards.includes("DataRequest");

  const handleStatusUpdate = async (row, newStatus) => {
    if (newStatus === "Done") {
      const result = await Swal.fire({
        title: "Are you sure?",
        text: "Do you want to mark this request as completed?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, complete it!",
      });

      if (result.isConfirmed) {
        const payload = { RequestID: row.id };
        try {
          await aixApi.put(`/updateRequestStatus`, payload);
          toast.success("Status updated successfully!");
          setResponseData((prev) => {
            if (!prev?.RequestList) return prev;
            return {
              ...prev,
              RequestList: prev.RequestList.map((item) =>
                item.RequestID === row?.id ? { ...item, Status: "Done" } : item,
              ),
            };
          });
          window.location.reload();
        } catch (error) {
          console.error("Error updating status: ", error.message);
          toast.error("Failed to update status!");
        }
      }
    }
  };

  const styles = useMemo(
    () => ({
      tableHeader: { display: "flex", alignItems: "center", mb: 2 },
      headerText: {
        fontWeight: 600,
        color: "#c71b27ff",
        mr: 2,
        fontFamily: "Montserrat",
        lineHeight: 1.4,
      },
      headerLine: {
        flexGrow: 1,
        height: 3,
        background: "linear-gradient(to right, #c71b27ff, transparent)",
      },
      blinkingText: {
        color: "red",
        animation: "blink 1s infinite",
        fontWeight: "bold",
        fontFamily: "Montserrat",
        lineHeight: 1.4,
      },
      completedText: {
        color: "green",
        fontWeight: "bold",
        fontFamily: "Montserrat",
        lineHeight: 1.4,
      },
      tableCell: {
        fontFamily: "Montserrat",
        fontSize: "0.8rem",
        padding: "4px 6px",
        fontWeight: "medium",
        border: "1px solid rgba(0, 0, 0, 0.12)",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        lineHeight: 1.4,
      },
      remarkCell: {
        fontFamily: "Montserrat",
        fontSize: "0.8rem",
        fontWeight: "medium",
        padding: "4px 6px",
        border: "1px solid rgba(0, 0, 0, 0.12)",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        maxWidth: "300px",
        lineHeight: 1.4,
      },
      tableHeaderCell: {
        fontFamily: "Montserrat",
        fontWeight: "bold",
        backgroundColor: "#c71b27ff",
        color: "white",
        fontSize: "0.75rem",
        padding: "4px 6px",
        border: "1px solid rgba(0, 0, 0, 0.12)",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        lineHeight: 1.4,
      },
      tableContainer: { width: "100%", overflowX: "hidden" },
      table: { width: "100%", tableLayout: "fixed" },
    }),
    [],
  );

  const columns = useMemo(() => {
    const baseColumns = [
      { field: "requestedBy", headerName: "Requested By", width: "12%" },
      { field: "dateTime", headerName: "Date & Time", width: "7%" },
      { field: "crewType", headerName: "CrewType", width: "5%" },
      { field: "dataType", headerName: "DataType", width: "6%" },
      { field: "department", headerName: "Department", width: "8%" },
      { field: "remark", headerName: "Remark", width: "35%", isRemark: true },
    ];

    if (showStatusButton) {
      baseColumns.push({ field: "status", headerName: "Status", width: "10%" });
    }
    return baseColumns;
  }, [showStatusButton]);

  const rows = useMemo(() => {
    if (!responseData?.RequestList) return [];

    const sorted = [...responseData.RequestList].sort(
      (a, b) => new Date(b.RequestAt) - new Date(a.RequestAt),
    );

    return sorted.map((item) => ({
      id: item.RequestID,
      requestedBy: item.RequestedBy,
      dateTime: item.RequestAt,
      crewType: item.CrewType,
      dataType: item.DataType,
      department: item.Department,
      remark: item.Remark || "-",
      status: item.Status,
    }));
  }, [responseData]);

  const pendingCount = useMemo(
    () => rows.filter((row) => row.status === "Pending").length,
    [rows],
  );
  const completedCount = useMemo(
    () => rows.filter((row) => row.status === "Done").length,
    [rows],
  );

  const TableSkeleton = () => (
    <Box sx={{ width: "100%", height: "100%", overflow: "hidden" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 3,
        }}
      >
        <Skeleton variant="text" width={250} height={45} />
        <Skeleton
          variant="rectangular"
          width={120}
          height={35}
          sx={{ borderRadius: 1 }}
        />
      </Box>
      <Box sx={{ height: "calc(100% - 80px)", overflowY: "auto" }}>
        <Box sx={{ display: "flex", mb: 1 }}>
          {Array.from({ length: showStatusButton ? 7 : 6 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="rectangular"
              width={`${100 / (showStatusButton ? 7 : 6)}%`}
              height={32}
              sx={{ mx: 0.5, borderRadius: 1 }}
            />
          ))}
        </Box>
        {Array.from({ length: 8 }).map((_, rowIndex) => (
          <Box key={rowIndex} sx={{ display: "flex", mb: 1 }}>
            {Array.from({ length: showStatusButton ? 7 : 6 }).map(
              (_, colIndex) => (
                <Skeleton
                  key={colIndex}
                  variant="text"
                  width={`${100 / (showStatusButton ? 7 : 6)}%`}
                  height={24}
                  sx={{ mx: 0.5 }}
                />
              ),
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        bgcolor: "#f5f5f5",
      }}
    >
      <style>
        {`
          @keyframes blink {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
          }
          .remark-field .MuiInputBase-input {
            font-family: 'Montserrat', sans-serif;
            white-space: normal;
          }
        `}
      </style>
      <Navbar name="Data Request" />
      <Box sx={{ flex: 1, overflow: "auto", bgcolor: "#f5f5f5" }}>
        <Container
          maxWidth="xxl"
          sx={{ py: { xs: 2, md: 3 }, px: { xs: 1, md: 3 }, height: "100%" }}
        >
          {!isActiveSuperAdmin && (
            <Paper
              elevation={0}
              sx={{
                p: 5,
                mt: 3,
                width: "100%",
                borderRadius: 5,
                border: "2px solid #E0E0E0",
              }}
            >
              <Typography
                variant="h4"
                fontFamily="Montserrat"
                textTransform="uppercase"
                color="#c71b27ff"
                textAlign="center"
                fontWeight="bold"
                gutterBottom
              >
                Please enter your request below
              </Typography>

              <Box
                sx={{ height: 6, bgcolor: "#c71b27ff", borderRadius: 5, mb: 4 }}
              />

              <Box
                sx={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Grid spacing={4}>
                  <Grid container spacing={4}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        disabled
                        required
                        fullWidth
                        type="email"
                        label="Requested By"
                        value={userEmail || ""}
                        sx={{
                          minWidth: 500,
                          backgroundColor: "#f6f7fb",
                          borderRadius: "10px",
                          "& .MuiInputBase-input": { fontFamily: "Montserrat" },
                        }}
                      />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        required
                        label="Department"
                        value={department}
                        onChange={handleDepartmentChange}
                        error={!!departmentError}
                        helperText={departmentError || " "}
                        sx={{
                          minWidth: 500,
                          backgroundColor: "#f6f7fb",
                          borderRadius: "10px",
                          "& .MuiInputBase-input": { fontFamily: "Montserrat" },
                        }}
                      />
                    </Grid>
                  </Grid>

                  <Grid container spacing={4} sx={{ my: 4 }}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Autocomplete
                        disablePortal
                        value={formData.crewType}
                        getOptionLabel={(option) => option?.name || ""}
                        sx={{
                          minWidth: 500,
                          backgroundColor: "#f6f7fb",
                          borderRadius: "10px",
                          "& .MuiInputBase-input": { fontFamily: "Montserrat" },
                        }}
                        onChange={(_, newValue) =>
                          setFormData((prev) => ({
                            ...prev,
                            crewType: newValue,
                          }))
                        }
                        renderInput={(params) => (
                          <TextField {...params} label="Crew Type" required />
                        )}
                        options={[
                          { name: "All", key: "all" },
                          { name: "Cabin Crew", key: "cabin_crew" },
                          { name: "Cockpit", key: "cockpit" },
                        ]}
                      />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                      <Autocomplete
                        disablePortal
                        value={formData.dataType}
                        getOptionLabel={(option) => option?.name || ""}
                        sx={{
                          minWidth: 500,
                          backgroundColor: "#f6f7fb",
                          borderRadius: "10px",
                          "& .MuiInputBase-input": { fontFamily: "Montserrat" },
                        }}
                        onChange={(_, newValue) =>
                          setFormData((prev) => ({
                            ...prev,
                            dataType: newValue,
                          }))
                        }
                        renderInput={(params) => (
                          <TextField {...params} label="Data Type" required />
                        )}
                        options={[
                          { name: "Roster", key: "roster" },
                          { name: "Pilots Log Book", key: "pilots_log_book" },
                          { name: "Training", key: "training" },
                          { name: "Leaves", key: "leaves" },
                          { name: "Others", key: "others" },
                        ]}
                      />
                    </Grid>
                  </Grid>

                  <Grid container spacing={4}>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        rows={8}
                        multiline
                        fullWidth
                        label="Remark"
                        value={remark}
                        className="remark-field"
                        onChange={handleRemarkChange}
                        error={!!remarkError}
                        helperText={
                          remarkError || `${remark.length}/1024 characters`
                        }
                        inputProps={{ maxLength: 1024 }}
                        sx={{
                          borderRadius: 2,
                          "& .MuiInputBase-input": { fontFamily: "Montserrat" },
                        }}
                      />
                    </Grid>
                  </Grid>
                </Grid>

                <Button
                  variant="contained"
                  onClick={handleSubmit}
                  disabled={!isFormValid || loading}
                  sx={{
                    px: 6,
                    py: 2,
                    mt: 4,
                    borderRadius: 3,
                    backgroundColor: "#c71b27ff",
                    "&:hover": { backgroundColor: "#FF8C00" },
                    fontFamily: "Montserrat",
                    "&.Mui-disabled": {
                      backgroundColor: "rgba(255, 99, 34, 0.5)",
                      color: "#fff",
                    },
                  }}
                >
                  {loading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    "Submit"
                  )}
                </Button>
              </Box>
            </Paper>
          )}

          <Paper
            sx={{
              p: { xs: 2, md: 3 },
              mt: 3,
              borderRadius: 2,
              boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
              border: "1px solid #e0e0e0",
              bgcolor: "white",
            }}
          >
            {isLoading || loading ? (
              <TableSkeleton />
            ) : (
              <>
                <Box sx={styles.tableHeader}>
                  <Typography
                    variant="h5"
                    fontFamily="Montserrat"
                    sx={styles.headerText}
                  >
                    Data Requests
                  </Typography>
                  <Box sx={styles.headerLine} />
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Chip
                      label={`Pending: ${pendingCount}`}
                      color="error"
                      sx={{ fontWeight: "bold", fontFamily: "Montserrat" }}
                    />
                    <Chip
                      label={`Completed: ${completedCount}`}
                      color="success"
                      sx={{ fontWeight: "bold", fontFamily: "Montserrat" }}
                    />
                    <ExportToExcel
                      apiData={rows}
                      columnDefs={columns}
                      fileName={`StatMach_Data_Requests`}
                    />
                  </Box>
                </Box>
                <Box sx={{ maxHeight: 700, overflow: "auto" }}>
                  <TableContainer sx={styles.tableContainer}>
                    <Table stickyHeader sx={styles.table}>
                      <TableHead>
                        <TableRow>
                          {columns.map((column) => (
                            <TableCell
                              key={column.field}
                              sx={styles.tableHeaderCell}
                              style={{ width: column.width }}
                            >
                              {column.headerName}
                            </TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {rows.map((row, index) => (
                          <TableRow
                            key={row.id}
                            sx={{
                              backgroundColor:
                                index % 2 === 0
                                  ? "rgba(255, 224, 224, 0.8)"
                                  : "rgba(224, 255, 255, 0.8)",
                            }}
                          >
                            {columns.map((column) => (
                              <TableCell
                                key={`${row.id}-${column.field}`}
                                sx={
                                  column.isRemark
                                    ? styles.remarkCell
                                    : styles.tableCell
                                }
                                title={row[column.field]}
                              >
                                {column.field === "status" ? (
                                  row.status === "Done" ? (
                                    <Typography sx={styles.completedText}>
                                      Completed
                                    </Typography>
                                  ) : (
                                    <Box
                                      sx={{
                                        display: "flex",
                                        alignItems: "center",
                                      }}
                                    >
                                      <Typography sx={styles.blinkingText}>
                                        Pending
                                      </Typography>
                                      <Select
                                        value={row.status}
                                        onChange={(e) =>
                                          handleStatusUpdate(
                                            row,
                                            e.target.value,
                                          )
                                        }
                                        size="small"
                                        sx={{
                                          minWidth: 60,
                                          ml: 1,
                                          fontFamily: "Montserrat",
                                        }}
                                      >
                                        <MenuItem
                                          value="Pending"
                                          sx={{ fontFamily: "Montserrat" }}
                                        >
                                          Pending
                                        </MenuItem>
                                        <MenuItem
                                          value="Done"
                                          sx={{ fontFamily: "Montserrat" }}
                                        >
                                          Completed
                                        </MenuItem>
                                      </Select>
                                    </Box>
                                  )
                                ) : (
                                  row[column.field]
                                )}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </>
            )}
          </Paper>
        </Container>
      </Box>
    </Box>
  );
};

export default DataRequestPage;
