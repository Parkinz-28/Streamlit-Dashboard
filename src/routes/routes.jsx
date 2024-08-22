import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ROUTECONSTANT from "@core/routeConstants";

import {
  ProjectManagement,
  WorkSpaceCanvas,
  NotFound,
  NoAccess,
  ProjectDashboard,
  Templates,
  BannerDashboardPage
} from "../pages";
import PropTypes from "prop-types";

const AppRoutes = (props) => (
  <Routes>
    <Route exact path={`/`} element={props.isNotAuthorised ? <NoAccess /> : <Navigate to={`/${ROUTECONSTANT.PROJECT}`} />} />
    <Route path={`/${ROUTECONSTANT.PROJECT}`} element={props.isNotAuthorised ? <NoAccess /> : <ProjectManagement />} />
    <Route path={`/${ROUTECONSTANT.ARCHIVEDPROJECTS}`} element={props.isNotAuthorised ? <NoAccess /> : <ProjectManagement />} />
    <Route path={`/${ROUTECONSTANT.WORKSPACE}/:urlProjectId/:studyShortName/:versionNumber?`} element={props.isNotAuthorised ? <NoAccess /> : <WorkSpaceCanvas />} />
    <Route path={`/${ROUTECONSTANT.ProjectLanding}/:urlProjectId`} element={props.isNotAuthorised ? <NoAccess /> : <ProjectDashboard />} />
    <Route path={`/${ROUTECONSTANT.TEMPLATEPAGE}`} element={props.isNotAuthorised ? <NoAccess /> : <Templates/>} />
    <Route
      exact
      path={`/`}
      element={
        props.isNotAuthorised ? (
          <NoAccess />
        ) : (
          <Navigate to={`/${ROUTECONSTANT.PROJECT}`} />
        )
      }
    />
    <Route
      path={`/${ROUTECONSTANT.PROJECT}`}
      element={props.isNotAuthorised ? <NoAccess /> : <ProjectManagement />}
    />
    <Route
      path={`/${ROUTECONSTANT.ARCHIVEDPROJECTS}`}
      element={props.isNotAuthorised ? <NoAccess /> : <ProjectManagement />}
    />
    <Route
      path={`/${ROUTECONSTANT.WORKSPACE}/:urlProjectId/:studyShortName/:versionNumber?`}
      element={props.isNotAuthorised ? <NoAccess /> : <WorkSpaceCanvas />}
    />
    <Route
      path={`/${ROUTECONSTANT.ProjectLanding}/:urlProjectId`}
      element={props.isNotAuthorised ? <NoAccess /> : <ProjectDashboard />}
    />
    <Route
      path={`/${ROUTECONSTANT.BannerSettings}`}
      element={props.isBannerRole && props.loadMainPage ? <BannerDashboardPage /> :  <NoAccess /> }
    />
    <Route exact path="*" element={<NotFound />} />
    <Route exact path={`/${ROUTECONSTANT.NOTFOUND}`} element={<NotFound />} />
    <Route exact path={`/${ROUTECONSTANT.NOACCESS}`} element={<NoAccess />} />
  </Routes>
);

AppRoutes.propTypes = {
  isNotAuthorised: PropTypes.bool,
  isBannerRole: PropTypes.bool,
  loadMainPage: PropTypes.bool
};

export default React.memo(AppRoutes);
