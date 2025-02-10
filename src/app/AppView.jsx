import React, { useMemo } from 'react';
import {
  AuthenticatedTemplate,
} from "@azure/msal-react";
import { HvSnackbarProvider, theme } from "@hitachivantara/uikit-react-core";
import { AppInsightsContext } from "@microsoft/applicationinsights-react-js";
import { RouterProvider, createBrowserRouter, Outlet } from "react-router-dom";
import { css } from "@emotion/css";

import AppBarView from "@components/appBar/AppBarView";
import { appInsights, reactPlugin } from "@core/AppInsights/appInsights.js";
import DialogsComponent from '@components/appBar/DialogsComponent';
import { appRoutes } from '@routes/routes';
import { SNACKBAR_AUTO_HIDE_DURATION } from '@core/constants';
import useApp from './useApp';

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

const router = createBrowserRouter([
  {
    element: (
      <>
        <DialogsComponent />
        <AuthenticatedTemplate>
          <HvSnackbarProvider className={styles.messageStyle} autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION}>
            <header className={`${styles.header}`}>
              <AppBarView />
            </header>
          </HvSnackbarProvider>
        </AuthenticatedTemplate>
        <main className={styles.mainContainer}>
          <Outlet /> 
        </main>
      </>
    ), 
    children: appRoutes()
  },
])

function AppView() {
  const classes = styles;

  useApp();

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
