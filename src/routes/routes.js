import { Routes, Route, Navigate } from "react-router-dom";
import ROUTECONTANT from "../core/routeConstants";
import {
  ProjectManagement,
  ProjectExecution,
  ProjectConfiguration,
  WorkflowManagement,
  StudyManagement,
  NotFound,
  RoleManagement,
  NoAccess
} from "../pages";
const AppRoutes = () => (
  <Routes>
    <Route exact path={`/`} element={<Navigate to={`/${ROUTECONTANT.PROJECT}`} />} />
    <Route path={`/${ROUTECONTANT.PROJECT}`} element={<ProjectManagement />} />
    <Route path={`/${ROUTECONTANT.STUDY}`} element={<StudyManagement />} />
    <Route path={`/${ROUTECONTANT.EXECUTION}`} element={<ProjectExecution />} />
    <Route path={`/${ROUTECONTANT.CONFIGURATION}`} element={<ProjectConfiguration />} />
    <Route path={`/${ROUTECONTANT.WORKFLOW}`} element={<WorkflowManagement />} />
    <Route path={`/${ROUTECONTANT.ROLE}`} element={<RoleManagement />} />
    <Route exact path="*" element={ <Navigate to={`/${ROUTECONTANT.NOTFOUND}`} replace />} />
    <Route exact path={`/${ROUTECONTANT.NOTFOUND}`} element={ <NotFound/>} />
    <Route exact path={`/${ROUTECONTANT.NOACCESS}`} element={ <NoAccess/>} />
  </Routes>
);

export default AppRoutes;
