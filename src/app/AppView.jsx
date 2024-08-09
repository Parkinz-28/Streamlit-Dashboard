import React from 'react';
import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";
import { makeStyles, useTheme } from "@mui/styles";
import { HvLoading, HvSnackbarProvider } from "@hitachivantara/uikit-react-core";
import { AppInsightsContext } from "@microsoft/applicationinsights-react-js";
import { Routes, Route, Navigate } from "react-router-dom";

import AppRoutes from "@routes/routes";
import AppBarView from "@components/appBar/AppBarView";
import { Login } from "@pages";
import { ERROR_CODE_NO_ACCESS, SNACKBAR_AUTO_HIDE_DURATION, BANNER_VARIENT_MAP, URL_PROJECT, INFO_TYPE } from "@core/constants";
import useApp from "./useApp";
import { appInsights, reactPlugin } from "@core/AppInsights/appInsights.js";
import NoAccess from "@pages/noAccess/NoAccessView.jsx";
import BannerContent from '@hitachivantara/uikit-react-core/dist/Banner/BannerContent';
import { Info } from "@hitachivantara/uikit-react-icons";
import DialogsComponent from '@components/appBar/DialogsComponent';

appInsights.loadAppInsights();
appInsights.trackPageView();
const useStyles = makeStyles((theme) => ({
  header: {
    position: "relative",
    zIndex: "1",
    width: "100%",
    float: "left",
    "& .HvHeader-root": {
      position: "unset",
    }
  },
  mainContainer: {
    position: "relative",
    zIndex: "0",
    flex: 1,
    paddingTop: "1px"
  },
  centerLoading: {
    height: "calc(100vh - 50px)",
  },
  messageStyle: {
    "& .SnackbarItem-message": {
      padding: "3px 0px",
    },
    "& .HvSnackbarContentWrapper-root": {
      width: "350px !important"
    },
    "& .HvSnackbarContentWrapper-messageText": {
      width: "270px"
    },
  },
  BannerContentStyle: {
    display: "flex",
    float: "left",
    width: "100%",
    "& .HvBannerContent": {
      height: "48px !important"
    },
    "& .HvActionContainer-actionContainer": {
      height: "32px",
      display: "none"
    },
    "& .HvMessageContainer-message": {
      maxWidth: "100%",
      height: "21px"
    },
    "& HvBannerContent-message": {
      padding: "8px"
    },
    "& .HvBannerContent-outContainer": {
      float: "left"
    }
  },
  variantTestStyle: {
    "& .HvTypography-normalText": {
      lineHeight: "21px !important"
    }
  },
  AppStyle: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    position: "relative",
    float: "left",
    width: "100%",
    overflow: "hidden"
  },
  bannerHadder: {
    zIndex: "100",
    position: "sticky",
    top: 0
  }
}));
function AppView() {
  const { isNotAuthorised, loadMainPage, userDetails, getBannerDetails } = useApp();
  const theme = useTheme();
  const homePage = window.location.pathname === URL_PROJECT;
  const bannerDetail = getBannerDetails?.banner[0];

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
      <div className={`${"App"} ${classes.AppStyle}`}>
      <DialogsComponent />
        {(loadMainPage || window.location.pathname === ERROR_CODE_NO_ACCESS) && (
          <AuthenticatedTemplate>
            {!isNotAuthorised && (
              <HvSnackbarProvider className={classes.messageStyle} autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION}>
              <div style={classes.bannerHeader}>
                  {(loadMainPage && homePage && bannerDetail?.is_active) && <div className={classes.BannerContentStyle}>
                    <BannerContent
                      classes={{ root: classes.variantTestStyle }}
                      customIcon={bannerDetail.banner_type === INFO_TYPE ? <Info />: ""}
                      showIcon
                      content={bannerDetail?.banner_text}
                      variant={BANNER_VARIENT_MAP[bannerDetail?.banner_type] || bannerDetail?.banner_type.toLowerCase()}
                    />
                  </div>}
                  <header className={`${classes.header} ${(bannerDetail?.is_active && homePage) && classes.bannerHadder}`}>
                    <AppBarView />
                  </header>
                </div>
              </HvSnackbarProvider>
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

export default React.memo(AppView);
