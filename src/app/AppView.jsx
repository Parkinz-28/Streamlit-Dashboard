import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";
import { Routes, Route, Navigate } from "react-router-dom";
import AppRoutes from "./../routes/routes";
import AppBarView from "../components/appBar/AppBarView";
import { Login } from "../pages";
import { makeStyles, useTheme } from "@mui/styles";
import { HEADER_FIXED_HEIGHT, ERROR_CODE_NO_ACCESS } from "./../core/constants";
import useApp from "./useApp";
import { HvLoading } from "@hitachivantara/uikit-react-core";
import { AppInsightsContext } from "@microsoft/applicationinsights-react-js";
import { appInsights, reactPlugin } from "./../core/AppInsights/appInsights.js";
import NoAccess from "./../pages/noAccess/NoAccessView.jsx";

appInsights.loadAppInsights();
appInsights.trackPageView();


const useStyles = makeStyles((theme) => ({
  header: {
    height: HEADER_FIXED_HEIGHT,
    position: "relative",
    zIndex: "1",
  },
  mainContainer: {
    position: "relative",
    zIndex: "0",
  },
  centerLoading: {
    height: "calc(100vh - 50px)",
  },
}));

function AppView() {
  const { isNotAuthorised, loadMainPage, userDetails } = useApp();
  const theme = useTheme();
  const classes = useStyles();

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
          background-color: ${theme.hv.palette.atmosphere.atmo5};
        }
        ::-webkit-scrollbar-thumb:hover {
          background-color: ${theme.hv.palette.atmosphere.atmo5};
        }
      `}
      </style>
      <div className="App">
        {(loadMainPage || window.location.pathname === ERROR_CODE_NO_ACCESS) && (
          <AuthenticatedTemplate>
            {!isNotAuthorised && (
              <header className={classes.header}>
                <AppBarView />
              </header>
            )}
          </AuthenticatedTemplate>
        )}
        <main className={classes.mainContainer}>
          {userDetails !== null ? (
            loadMainPage ? (
              <AuthenticatedTemplate>
                <AppRoutes isNotAuthorised={isNotAuthorised} />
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

export default AppView;
