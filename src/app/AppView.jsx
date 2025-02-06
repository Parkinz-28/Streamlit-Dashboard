import React, { useMemo } from 'react';
import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
  useMsal
} from "@azure/msal-react";
import { HvLoading, HvSnackbarProvider, theme } from "@hitachivantara/uikit-react-core";
import { AppInsightsContext } from "@microsoft/applicationinsights-react-js";
import { Navigate, RouterProvider, createBrowserRouter, Outlet } from "react-router-dom";
import { css } from "@emotion/css";

import AppBarView from "@components/appBar/AppBarView";
import { Login } from "@pages";
import { ERROR_CODE_NO_ACCESS, SNACKBAR_AUTO_HIDE_DURATION } from "@core/constants";
import useApp from "./useApp";
import { appInsights, reactPlugin } from "@core/AppInsights/appInsights.js";
import DialogsComponent from '@components/appBar/DialogsComponent';
import { appRoutes } from '@routes/routes';

appInsights.loadAppInsights();
appInsights.trackPageView();
const styles = {
  header: css({
    position: "relative",
    zIndex: "1",
    width: "100%",
    float: "left",
    "& .HvHeader-root": {
      position: "unset !important",
    }
  }),
  mainContainer: css({
    position: "relative",
    zIndex: "0",
    flex: 1,
    paddingTop: "1px"
  }),
  centerLoading: css({
    height: "calc(100vh - 50px)",
  }),
  messageStyle: css({
    "& .SnackbarItem-message": {
      padding: "3px 0px",
    },
    "& .HvSnackbar-Content-root": {
      width: "350px !important"
    },
    "& .HvSnackbar-Content-messageText ": {
      width: "270px"
    },
  }),
  AppStyle: css({
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    position: "relative",
    float: "left",
    width: "100%",
    overflow: "hidden"
  }),
};
function AppView() {
  const { isNotAuthorised, loadMainPage, userDetails, isSuperAdminRole, isAdminOrSuperAdmin, isPermissionsLoaded } = useApp();
  const classes = styles;


  const { accounts } = useMsal();
  const isAuthenticated = accounts.length > 0;

  const authenticatedRoutes = useMemo(() => appRoutes({ isNotAuthorised, isSuperAdminRole, isAdminOrSuperAdmin, isPermissionsLoaded }), [isNotAuthorised, isSuperAdminRole, isAdminOrSuperAdmin, isPermissionsLoaded]);
  const unAuthenticatedRoutes = useMemo(() => [
    { path: '/', element: <Login/> },
    { path: '*', element: <Navigate to={`/`} /> }
  ]);

  const router = useMemo(() => createBrowserRouter([
    {
      element: (
        <>
          <DialogsComponent />
          {
            (loadMainPage || window.location.pathname === ERROR_CODE_NO_ACCESS) && (
            <AuthenticatedTemplate>
              <HvSnackbarProvider className={classes.messageStyle} autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION}>
                <header className={`${classes.header}`}>
                  <AppBarView />
                </header>
              </HvSnackbarProvider>
            </AuthenticatedTemplate>
          )}
          <main className={classes.mainContainer}>
            {userDetails !== null ? (
              loadMainPage && isPermissionsLoaded ? (
                <AuthenticatedTemplate>
                  <Outlet />
                </AuthenticatedTemplate>
              ) : (
                <HvLoading />
              )
            ) : (
              <></>
            )}
            <UnauthenticatedTemplate>
              <Outlet />
            </UnauthenticatedTemplate>
          </main>
        </>
      ), 
      children: isAuthenticated ? authenticatedRoutes : unAuthenticatedRoutes
    },
  ]), [authenticatedRoutes, unAuthenticatedRoutes, loadMainPage, window.location.pathname, isAuthenticated]);

  return (
    <AppInsightsContext.Provider value={reactPlugin}>

      <style>
        {`
        ::-webkit-scrollbar {
          width: 7px;
          height: 7px;
        }        
        ::-webkit-scrollbar-thumb {
          border-radius: 5px;
          background-color: ${theme.colors.secondary_60};
        }
        ::-webkit-scrollbar-thumb:hover {
          background-color: ${theme.colors.secondary_60};
        }
      `}
      </style>
      <div className={`${"App"} ${classes.AppStyle}`}>
        <RouterProvider router={router} />
      </div>
    </AppInsightsContext.Provider>

  );
}

export default React.memo(AppView);
