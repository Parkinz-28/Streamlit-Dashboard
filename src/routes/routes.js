import { Routes, Route, Navigate } from "react-router-dom";
import ROUTECONTANT from "../core/routeConstants";
import {
  ProjectManagement,
  ProjectExecution,
  ProjectConfiguration,
  WorkspaceManagement,
  StudyManagement,
  NotFound,
  RoleManagement,
  NoAccess
} from "../pages";
const AppRoutes = (props) => (
  <Routes>
    <Route exact path={`/`} element={props.isNotAuthorised ? <NoAccess/> : <Navigate to={`/${ROUTECONTANT.PROJECT}`} />} />
    <Route path={`/${ROUTECONTANT.PROJECT}`} element={props.isNotAuthorised ? <NoAccess /> : <ProjectManagement />} />
    <Route path={`/${ROUTECONTANT.STUDY}`} element={props.isNotAuthorised ? <NoAccess /> : <StudyManagement />} />
    <Route path={`/${ROUTECONTANT.EXECUTION}`} element={props.isNotAuthorised ? <NoAccess /> : <ProjectExecution />} />
    <Route path={`/${ROUTECONTANT.CONFIGURATION}`} element={props.isNotAuthorised ? <NoAccess /> : <ProjectConfiguration />} />
    <Route path={`/${ROUTECONTANT.WORKSPACE}`} element={props.isNotAuthorised ? <NoAccess /> : <WorkspaceManagement />} />
    <Route path={`/${ROUTECONTANT.ROLE}`} element={props.isNotAuthorised ? <NoAccess />:<RoleManagement />} />
    <Route exact path="*" element={ <NotFound/>} />
    <Route exact path={`/${ROUTECONTANT.NOTFOUND}`} element={ <NotFound/>} />
  </Routes>
);

export default AppRoutes;
