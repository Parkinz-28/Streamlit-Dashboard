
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
import WorkSpaceCanvasWrapper from "../pages/workflowManagement/WorkSpaceCanvasWrapper";
import ProtectedRoute from "@components/protectedRoute/ProtectedRoute";
import { ROUTE_GUARD_TYPES } from "@components/protectedRoute/routeGuardTypes";

export const appRoutes = () => {
  return [
    {
      path: "/",
      element: (
        <ProtectedRoute routeGuardType={ROUTE_GUARD_TYPES.BASIC_AUTHORIZATION} isBasePath={true}>
          <Navigate to={`/${ROUTECONSTANT.PROJECT}`} />
        </ProtectedRoute>
      )
    },
    {
      path: `/${ROUTECONSTANT.PROJECT}`,
      element: (
        <ProtectedRoute routeGuardType={ROUTE_GUARD_TYPES.BASIC_AUTHORIZATION}>
          <ProjectManagement />
        </ProtectedRoute>
      )
    },
    {
      path: `/${ROUTECONSTANT.ARCHIVEDPROJECTS}`,
      element: (
        <ProtectedRoute routeGuardType={ROUTE_GUARD_TYPES.BASIC_AUTHORIZATION}>
          <ProjectManagement />
        </ProtectedRoute>
      )
    },
    {
      path: `/${ROUTECONSTANT.WORKSPACE}/:urlProjectId/:studyShortName/:versionNumber?`,
      element: (
        <ProtectedRoute routeGuardType={ROUTE_GUARD_TYPES.BASIC_AUTHORIZATION}>
          <WorkSpaceCanvasWrapper />
        </ProtectedRoute>
      )
    },
    {
      path: `/${ROUTECONSTANT.ProjectLanding}/:urlProjectId`,
      element: (
        <ProtectedRoute routeGuardType={ROUTE_GUARD_TYPES.BASIC_AUTHORIZATION}>
          <ProjectDashboard />
        </ProtectedRoute>
      )
    },
    {
      path: `/${ROUTECONSTANT.GridStarSettings}/:tab?`,
      element: (
        <ProtectedRoute routeGuardType={ROUTE_GUARD_TYPES.SUPER_ADMIN}>
          <SettingsDashboard />
        </ProtectedRoute>
      )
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
      element: (
        <ProtectedRoute routeGuardType={ROUTE_GUARD_TYPES.BASIC_AUTHORIZATION}>
          <Templates />
        </ProtectedRoute>
      )
    },
    {
      path: `/${ROUTECONSTANT.STUDYMANAGEMENTPAGE}`, 
      element: (
        <ProtectedRoute routeGuardType={ROUTE_GUARD_TYPES.SUPER_ADMIN}>
          <StudyManagement />
        </ProtectedRoute>
      )
    }
  ];
}

export default React.memo(appRoutes);
