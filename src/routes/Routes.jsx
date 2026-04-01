import { lazy } from 'react';
import PrivateRoutes from './PrivateRoutes';
import PublicRoutes from './PublicRoutes';
import NotAuthorized from '../components/ErrorPage/NotAuthorized';
import TaskTracker from '../pages/TaskTracker';
import SignIn from '../pages/auth/sign-in/SignIn';
import FlightSpecialQuals from '../pages/FlightSpecialQuals';

const TrainerUtilization = lazy(() => import('../pages/TrainerUtilization'));
const ErrorPage = lazy(() => import('../components/ErrorPage/ErrorPage'));
const FDGrossHeadCount = lazy(() => import('../pages/FDGrossHeadCount'));
const CCGrossHeadCount = lazy(() => import('../pages/CCGrossHeadCount'));
const NonAvailabilityNoav = lazy(() => import('../pages/NonAvailabilityNoav'));
const DashboardSummary = lazy(() => import('../pages/DashboardSummary'));
const StatMachReport = lazy(() => import('../pages/StatMachReport'));
const DocumentExpiryTracker = lazy(() => import('../pages/DocumentExpiryTracker'));
const CrewUtilization = lazy(() => import('../pages/CrewUtilization'));
const LeaveBalanceTracker = lazy(() => import('../pages/LeaveBalanceTracker'));
const ActualCrewHours = lazy(() => import('../pages/ActualCrewHours'));
const OperationalStatistics = lazy(() => import('../pages/OperationalStatistics'));
const InefficiencyCost = lazy(() => import('../pages/InefficiencyCost'));
const DataRequestPage = lazy(() => import('../pages/DataRequestPage'));
const OvertimeCost = lazy(() => import('../pages/OvertimeCost'));
const ActiveAlerts = lazy(() => import('../pages/ActiveAlerts'));
const StandbyUtilization = lazy(() => import('../pages/StandbyUtilization'));
const TrainerFeedback = lazy(() => import('../pages/TrainerFeedback'));
const SimUtilization = lazy(() => import('../pages/SimUtilization'));
const RosterAnalysis = lazy(() => import('../pages/RosterAnalysis'));
const RosterStability = lazy(() => import('../pages/RosterStability'));
const SpecialQualsTracker = lazy(() => import('../pages/SpecialQualsTracker'));

const CombineRoutes = () => {
  return [
    {
      path: '/*',
      element: <PublicRoutes Component={ErrorPage} title="Error Page" />,
      accessKey: null,
    },
    {
      path: '/',
      element: <PublicRoutes Component={SignIn} title="Sign-In" />,
      accessKey: null,
    },
    {
      path: '/sign-in',
      element: <PublicRoutes Component={SignIn} title="Sign-In" />,
      accessKey: null,
    },
    {
      path: '/not-authorized',
      element: <PublicRoutes Component={NotAuthorized} title="Not Authorized" />,
      accessKey: null,
    },
    {
      path: '/home',
      element: <PrivateRoutes Component={DashboardSummary} title="Master Dashboard Summary" />,
      accessKey: 'Home',
    },
    {
      path: '/fd-head-gross-count',
      element: <PrivateRoutes Component={FDGrossHeadCount} title="FD Head Gross Count" />,
      accessKey: 'FD',
    },
    {
      path: '/cc-head-gross-count',
      element: <PrivateRoutes Component={CCGrossHeadCount} title="CC Head Gross Count" />,
      accessKey: 'CC',
    },
    {
      path: '/trainer-utilization',
      element: <PrivateRoutes Component={TrainerUtilization} title="Trainer Utilization" />,
      accessKey: 'Trainer',
    },
    {
      path: '/non-availability-noav',
      element: <PrivateRoutes Component={NonAvailabilityNoav} title="Non Availability NOAV" />,
      accessKey: 'NOAV',
    },
    {
      path: '/doc-Qual-Expiry-Tracker',
      element: <PrivateRoutes Component={DocumentExpiryTracker} title="Doc/Qual Expiry Tracker" />,
      accessKey: 'Expiry',
    },
    {
      path: '/statmach-report',
      element: <PrivateRoutes Component={StatMachReport} title="StatMach Report" />,
      accessKey: 'Reports',
    },
    {
      path: '/crew-utilization',
      element: <PrivateRoutes Component={CrewUtilization} title="Crew Utilization" />,
      accessKey: 'CrewUtilization',
    },
    {
      path: '/leave-balance-tracker',
      element: <PrivateRoutes Component={LeaveBalanceTracker} title="Leave Balance Tracker" />,
      accessKey: 'Leave',
    },
    {
      path: '/operational-statistics',
      element: <PrivateRoutes Component={OperationalStatistics} title="Operational Statistics" />,
      accessKey: 'OperationalProductivity',
    },
    {
      path: '/actual-crew-hours',
      element: <PrivateRoutes Component={ActualCrewHours} title="Actual Crew Hours" />,
      accessKey: 'ActualHour',
    },
    {
      path: '/inefficiency',
      element: <PrivateRoutes Component={InefficiencyCost} title="Inefficiency Cost" />,
      accessKey: 'Inefficiency',
    },
    {
      path: '/dataRequest',
      element: <PrivateRoutes Component={DataRequestPage} title="Data Request" />,
      accessKey: 'DataRequest',
    },
    {
      path: '/overtimeCost',
      element: <PrivateRoutes Component={OvertimeCost} title="Overtime Cost" />,
      accessKey: 'Overtime',
    },
    {
      path: '/activeAlerts',
      element: <PrivateRoutes Component={ActiveAlerts} title="Active Alerts" />,
      accessKey: 'ActiveAlerts',
    },
    {
      path: '/task-tracker',
      element: <PrivateRoutes Component={TaskTracker} title="Task Tracker" />,
      accessKey: 'TaskTracker',
    },
    {
      path: '/standby-utilization',
      element: <PrivateRoutes Component={StandbyUtilization} title="Standby Utilization" />,
      accessKey: 'StandbyUtilization',
    },
    {
      path: '/trainer-feedback',
      element: <PrivateRoutes Component={TrainerFeedback} title="Trainer Feedback" />,
      accessKey: 'TrainerFeedback',
    },
    {
      path: '/sim-utilization',
      element: <PrivateRoutes Component={SimUtilization} title="Sim Utilization" />,
      accessKey: 'SimUtilization',
    },
    {
      path: '/roster-analysis',
      element: <PrivateRoutes Component={RosterAnalysis} title="Roster Analysis" />,
      accessKey: 'RosterAnalysis',
    },
    {
      path: '/roster-stability',
      element: <PrivateRoutes Component={RosterStability} title="Roster Stability" />,
      accessKey: 'RosterStability',
    },
    {
      path: '/special-quals-tracker',
      element: <PrivateRoutes Component={SpecialQualsTracker} title="Special Quals Tracker" />,
      accessKey: 'SpecialQualsTracker',
    },
    {
      path: '/cat-ops-monitor',
      element: <PrivateRoutes Component={FlightSpecialQuals} title="Cat Ops Monitor" />,
      accessKey: 'FlightSpecialQuals',
    },
  ];
};
export default CombineRoutes;
