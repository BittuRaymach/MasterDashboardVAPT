import { configureStore } from "@reduxjs/toolkit";
import fdCcHeadCountReducer from "./features/FDCCHeadCount/fdCcHeadCountSlice";
import getCcHeadCountReducer from "./features/CCHeadCount/CcHeadCountSlice";
import getTrainerHoursReducer from "./features/TrainerUtilization/getTrainerHoursSlice";
import getNoavRecordsReducer from "./features/NonAvailabilityNoav/getNoavRecordsSlice";
import getNoavCountReducer from "./features/NonAvailabilityNoav/getNoavCountSlice";
import getNoavpercentReducer from "./features/NonAvailabilityNoav/getNoavPercentSlice";
import getSummaryDataReducer from "./features/SummaryData/summaryDataSlice";
import getDocumentExpiryReducer from "./features/DocumentExpiry/documentExpirySlice";
import getAepVerificationReducer from "./features/DocumentExpiry/getAepVerificationSlice";
import getLeaveDistributionReducer from "./features/LeaveBalanceTracker/getLeaveDistributionSlice";
import getLeavePATLReducer from "./features/LeaveBalanceTracker/getLeavePATLSlice";
import getLeaveRosterReducer from "./features/LeaveBalanceTracker/getLeaveRosterSlice";
import getLeaveBalanceReducer from "./features/LeaveBalanceTracker/getLeaveBalanceSlice";
import crewUtilizationReducer from "./features/CrewUtilization/crewUtilizationSlice";
import operationalStatisticsReducer from "./features/OperationalStatistics/OperationalStatisticsSlice";
import actualCrewHoursReducer from "./features/ActualCrewHours/ActualCrewHoursSlice";
import getUserAccessReducer from "./features/UserAccess/getUserAccessSlice";
import InefficiencyCostReducer from "./features/InefficiencyCost/InefficiencyCostSlice";
import OvertimeCostReducer from "./features/OvertimeCost/OvertimeCostSlice";
import getNoavSummaryReducer from "./features/SummaryData/getNoavSummarySlices";
import userRequestsReducer from "./features/UserRequest/getUserRequestDataSlice";
import activeAlertsReducer from "./features/ActiveAlert/ActiveAlertSlice";
import getNoavAnPReducer from "./features/NonAvailabilityNoav/getNoavAnPSlice";
import getNoavParetoReducer from "./features/NonAvailabilityNoav/getNoavParetoSlice";
import getTaskUserAccessReducer from "./features/TaskTracker/getTaskUserAccessSlice";
import getTaskAssigneeReducer from "./features/TaskTracker/getTaskAssigneeSlice";
import getTaskLogReducer from "./features/TaskTracker/getTaskLogSlice";
import getTaskReducer from "./features/TaskTracker/getTaskSlice";
import postAddRemarkReducer from "./features/TaskTracker/PostAddRemarkSlice";
import postAddTaskReducer from "./features/TaskTracker/postAddTaskSlice";
import putUpdateTaskReducer from "./features/TaskTracker/putUpdateTaskSlice";
import updateStatusReducer from "./features/TaskTracker/updateStatusSlice";
import deleteTaskReducer from "./features/TaskTracker/deleteTaskSlice";
import getStandbyUtilizationReducer from "./features/Standby/getStandbyUtilizationSlice";
import getStandByDistributionReducer from "./features/Standby/getStandByDistributionSlice";
import getStandByConversionReducer from "./features/Standby/getStandByConversionSlice";
import getStandByTrendReducer from "./features/Standby/getStandByTrendSlice";
import getVacantComplementReducer from "./features/Standby/getVacantComplementSlice";
import getStandByCrewReducer from "./features/Standby/getStandByCrewSlice";
import getTrainerFeedbackReducer from "./features/TrainerFeedback/getTrainerFeedbackSlice";
import getContUncontReducer from "./features/NonAvailabilityNoav/getContUncontSlice";
import getSpecialQualReducer from "./features/SpecialQualsTracker/getSpecialQualSlice";
import getUpdatedAtReducer from "./features/LoadDate/getUpdatedAtSlice";
import getPilotQualificationReducer from "./features/FlightSpecialQuals/getPilotQualificationSlice";
import getSbyQualSliceReducer from "./features/FlightSpecialQuals/getSbyQualSlice";
import authReducer from "./features/AuthSlice/authSlice";
import getStabilityKPIReducer from "./features/RosterStability/getStabilityKPISlice";
import getFilterOptionSliceReducer from "./features/RosterStability/getFilterOptionSlice";
import getCrewChangeDistributionSliceReducer from "./features/RosterStability/getCrewChangeDistributionSlice";
import getDailyChangeVolumeSliceReducer from "./features/RosterStability/getDailyChangeVolumeSlice";
import getDisruptionTypeBreakDownReducer from "./features/RosterStability/getDisruptionTypeBreakDownSlice";
import getBottomCrewsReducer from "./features/RosterStability/getBottomCrewsSlice";
import getBottomBasesReducer from "./features/RosterStability/getBottomBasesSlice";
import getStabilityTrendReducer from "./features/RosterStability/getStabilityTrendSlice";
import getCrewWiseStabilityReducer from "./features/RosterStability/getCrewWiseStabilitySlice";

const store = configureStore({
  reducer: {
    fdCcHeadCount: fdCcHeadCountReducer,
    ccHeadCount: getCcHeadCountReducer,
    trainerHours: getTrainerHoursReducer,
    noavRecords: getNoavRecordsReducer,
    summaryData: getSummaryDataReducer,
    documentExpiry: getDocumentExpiryReducer,
    aepVerification: getAepVerificationReducer,
    leaveDistribution: getLeaveDistributionReducer,
    leavePATL: getLeavePATLReducer,
    leaveRoster: getLeaveRosterReducer,
    leaveBalance: getLeaveBalanceReducer,
    crewUtilization: crewUtilizationReducer,
    operationalStatistics: operationalStatisticsReducer,
    actualCrewHours: actualCrewHoursReducer,
    getUserAccess: getUserAccessReducer,
    noavcount: getNoavCountReducer,
    noavpercent: getNoavpercentReducer,
    inefficiencyCost: InefficiencyCostReducer,
    overtimeCost: OvertimeCostReducer,
    noavSummary: getNoavSummaryReducer,
    userRequestData: userRequestsReducer,
    activeAlerts: activeAlertsReducer,
    noavAnP: getNoavAnPReducer,
    noavPareto: getNoavParetoReducer,
    getTaskUserAccess: getTaskUserAccessReducer,
    getTaskAssignee: getTaskAssigneeReducer,
    getTaskLog: getTaskLogReducer,
    getTask: getTaskReducer,
    postAddRemark: postAddRemarkReducer,
    postAddTask: postAddTaskReducer,
    putUpdateTask: putUpdateTaskReducer,
    updateStatus: updateStatusReducer,
    deleteTask: deleteTaskReducer,
    standbyUtilization: getStandbyUtilizationReducer,
    standByDistribution: getStandByDistributionReducer,
    standbyConversion: getStandByConversionReducer,
    standByTrend: getStandByTrendReducer,
    vacantComplement: getVacantComplementReducer,
    standByCrew: getStandByCrewReducer,
    trainerFeedback: getTrainerFeedbackReducer,
    contuncont: getContUncontReducer,
    specialQual: getSpecialQualReducer,
    updatedAt: getUpdatedAtReducer,
    pilotQualification: getPilotQualificationReducer,
    sbyQual: getSbyQualSliceReducer,
    stabilityKPI: getStabilityKPIReducer,
    filterOption: getFilterOptionSliceReducer,
    crewChangeDistribution: getCrewChangeDistributionSliceReducer,
    dailyChangeVolume: getDailyChangeVolumeSliceReducer,
    disruptionTypeBreakDown: getDisruptionTypeBreakDownReducer,
    bottomCrews: getBottomCrewsReducer,
    bottomBases: getBottomBasesReducer,
    stabilityTrend: getStabilityTrendReducer,
    stabilityCrewWise: getCrewWiseStabilityReducer,

    auth: authReducer,
  },
});

export default store;

// middleware: (getDefaultMiddleware) =>
//   getDefaultMiddleware({
//     serializableCheck: true,
//   })
