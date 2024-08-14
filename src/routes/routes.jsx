import { Routes, Route, Navigate } from "react-router-dom";

import ROUTECONTANT from "@core/routeConstants";

import {
  ProjectManagement,
  WorkSpaceCanvas,
  NotFound,
  NoAccess,
  ProjectDashboard,
  BannerDashboardPage
} from "../pages";
import PropTypes from "prop-types";

const AppRoutes = (props) => (
  <Routes>
    <Route exact path={`/`} element={props.isNotAuthorised ? <NoAccess /> : <Navigate to={`/${ROUTECONTANT.PROJECT}`} />} />
    <Route path={`/${ROUTECONTANT.PROJECT}`} element={props.isNotAuthorised ? <NoAccess /> : <ProjectManagement />} />
    <Route path={`/${ROUTECONTANT.STUDY}`} element={props.isNotAuthorised ? <NoAccess /> : <NotFound />} />
    <Route path={`/${ROUTECONTANT.WORKSPACE}/:urlProjectId/:studyShortName/:versionNumber?`} element={props.isNotAuthorised ? <NoAccess /> : <WorkSpaceCanvas />} />
    <Route path={`/${ROUTECONTANT.ROLE}`} element={props.isNotAuthorised ? <NoAccess /> : <NotFound />} />
    <Route path={`/${ROUTECONTANT.ProjectLanding}/:urlProjectId`} element={props.isNotAuthorised ? <NoAccess /> : <ProjectDashboard />} />
    <Route exact path={`/${ROUTECONTANT.BannerSettings}`} element={<BannerDashboardPage />} />
    <Route exact path="*" element={<NotFound />} />
    <Route exact path={`/${ROUTECONTANT.NOTFOUND}`} element={<NotFound />} />
    <Route exact path={`/${ROUTECONTANT.NOACCESS}`} element={<NoAccess />} />
  </Routes>
);

AppRoutes.propTypes = {
  isNotAuthorised: PropTypes.bool
};

export default AppRoutes;
