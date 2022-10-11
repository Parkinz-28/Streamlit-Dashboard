import { Routes, Route, Navigate } from "react-router-dom";
import ROUTECONTANT from "../core/routeConstants";
import {
  ProjectManagement,
  ProjectExecution,
  ProjectConfiguration,
  WorkflowManagement,
  StudyManagement,
  NotFound,
  UnAuthorized,
  RoleManagement,
  Login
} from "../pages";
const AppRoutes = () => (
  <Routes>
    <Route exact path="/" element={<Navigate to={`/${ROUTECONTANT.LOGIN}`} />} />
    <Route path={`/${ROUTECONTANT.LOGIN}`} element={<Login />} />
    <Route path={`/${ROUTECONTANT.PROJECT}`} element={<ProjectManagement />} />
    <Route path={`/${ROUTECONTANT.STUDY}`} element={<StudyManagement />} />
    <Route path={`/${ROUTECONTANT.EXECUTION}`} element={<ProjectExecution />} />
    <Route path={`/${ROUTECONTANT.CONFIGURATION}`} element={<ProjectConfiguration />} />
    <Route path={`/${ROUTECONTANT.WORKFLOW}`} element={<WorkflowManagement />} />
    <Route path={`/${ROUTECONTANT.ROLE}`} element={<RoleManagement />} />
    <Route path="*" element={<NotFound />} />
    <Route path="*" element={<UnAuthorized />} />
  </Routes>
);

export default AppRoutes;
