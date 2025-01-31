import React from 'react';
import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";
import { HvLoading, HvSnackbarProvider, theme } from "@hitachivantara/uikit-react-core";
import { AppInsightsContext } from "@microsoft/applicationinsights-react-js";
import { Routes, Route, Navigate } from "react-router-dom";
import { css } from "@emotion/css";

import AppRoutes from "@routes/routes";
import AppBarView from "@components/appBar/AppBarView";
import { Login } from "@pages";
import { ERROR_CODE_NO_ACCESS, SNACKBAR_AUTO_HIDE_DURATION } from "@core/constants";
import useApp from "./useApp";
import { appInsights, reactPlugin } from "@core/AppInsights/appInsights.js";
import NoAccess from "@pages/noAccess/NoAccessView.jsx";
import DialogsComponent from '@components/appBar/DialogsComponent';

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
      <DialogsComponent />
        {(loadMainPage || window.location.pathname === ERROR_CODE_NO_ACCESS) && (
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
            loadMainPage && isPermissionsLoaded  ? (
              <AuthenticatedTemplate>
                <AppRoutes isNotAuthorised={isNotAuthorised} isSuperAdmin={isSuperAdminRole} loadMainPage={loadMainPage} isAdminOrSuperAdmin={isAdminOrSuperAdmin}/>
              </AuthenticatedTemplate>
            ) : (
              window.location.pathname !== ERROR_CODE_NO_ACCESS ?
                <HvLoading className={classes.centerLoading} />
                :
                <NoAccess />
            )
          ) : (
            <></>
          )}
          <UnauthenticatedTemplate>
            <Routes>
              <Route exact path="/" element={<Login />} />
              <Route path="*" element={<Navigate to={`/`} />} />
            </Routes>
          </UnauthenticatedTemplate>
        </main>
      </div>
    </AppInsightsContext.Provider>

  );
}

export default React.memo(AppView);
