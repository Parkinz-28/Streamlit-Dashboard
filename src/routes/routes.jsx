import { createBrowserRouter } from "react-router-dom";
import React from "react";
import { Navigate } from "react-router-dom";
import ROUTECONSTANT from "@core/routeConstants";

import {
  ProjectManagement,
  NotFound,
  NoAccess,
  ProjectDashboard,
  Templates,
  StudyManagement,
  SettingsDashboard
} from "../pages";
import PropTypes from "prop-types";
import WorkSpaceCanvasWrapper from "../pages/workflowManagement/WorkSpaceCanvasWrapper";

export const appRoutes = ({ isNotAuthorised, isSuperAdminRole, isAdminOrSuperAdmin, isPermissionsLoaded }) => {
  return [
    {
      path: "/",
      element: isNotAuthorised ? <NoAccess /> : <Navigate to={`/${ROUTECONSTANT.PROJECT}`} />,
    },
    {
      path: `/${ROUTECONSTANT.PROJECT}`,
      element: isNotAuthorised ? <NoAccess /> : <ProjectManagement />,
    },
    {
      path: `/${ROUTECONSTANT.ARCHIVEDPROJECTS}`,
      element: isNotAuthorised ? <NoAccess /> : <ProjectManagement />,
    },
    {
      path: `/${ROUTECONSTANT.WORKSPACE}/:urlProjectId/:studyShortName/:versionNumber?`,
      element: isNotAuthorised ? <NoAccess /> : <WorkSpaceCanvasWrapper />,
    },
    {
      path: `/${ROUTECONSTANT.ProjectLanding}/:urlProjectId`,
      element: isNotAuthorised ? <NoAccess /> : <ProjectDashboard />,
    },
    {
      path: `/${ROUTECONSTANT.GridStarSettings}/:tab?`,
      element: isSuperAdminRole ? <SettingsDashboard /> : <NoAccess />,
    },
    {
      path: "*",
      element: <NotFound />,
    },
    {
      path: `/${ROUTECONSTANT.NOTFOUND}`,
      element: <NotFound />,
    },
    {
      path: `/${ROUTECONSTANT.NOACCESS}`,
      element: <NoAccess />,
    },
    {
      path: `/${ROUTECONSTANT.TEMPLATEPAGE}`,
      element: isNotAuthorised ? <NoAccess /> : <Templates />,
    },
    {
      path: `/${ROUTECONSTANT.STUDYMANAGEMENTPAGE}`, 
      element: isAdminOrSuperAdmin ? <StudyManagement/> : <NoAccess />
    }
  ];
}

export default React.memo(appRoutes);
