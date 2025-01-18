
import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  HvVerticalNavigation,
  HvVerticalNavigationTree,
  HvContainer,
  HvButton,
  HvTypography,
  theme
} from "@hitachivantara/uikit-react-core";
import { useSelector } from 'react-redux';
import { css } from "@emotion/css";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import { Forwards, Home, Settings } from "@hitachivantara/uikit-react-icons";
import { BannerSettingsPage, GeneralSettingsPage } from "@pages";

const styles = {
  appBorder: css({
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
    alignItems: "center",
    backgroundColor: theme.colors.atmo1,
    maxWidth: "100%",
    padding: "16px",
    position: "relative",
    zIndex: "1"
}),
  displayBanner: css({
    fontSize: "20px",
    fontWeight: 400,
    lineHeight: "30px",
    color: theme.colors.secondary,
    display: "flex",
    alignItems: "center",
  }),
  homeButton:css({
    padding:"0px",
    minWidth:"0px",
    "& .HvButton-startIcon":{
      marginLeft: "0px"
    } 
  }),
  headerBarContent: css({
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    "& .MuiBreadcrumbs-separator": {
      marginLeft: "0px",
      marginRight: "0px"
    }
  }),
  navigationWidth: css({
    maxWidth: "200px",
    padding: "0px, 0px, 24px, 16px",
    gap: "24px",
    minHeight: "100vh",
    "& .HvVerticalNavigationTreeViewItem-selected>.HvVerticalNavigationTreeViewItem-content":{
        borderLeft:`2px solid ${theme.colors.secondary}`,
        backgroundColor: "white",
        fontWeight: "bold", 
    },
    backgroundColor: "transparent",
  }),
  dashboard: css({
    display: "flex",
    overflow: "hidden"
  }),
  content: css({
    background: "white",
    padding: "8px",
    flexGrow: 1,
    overflowY: "auto",
    boxShadow: `2px 0px 12px rgba(65, 65, 65, 0.12)`,
  })
};

const classes = styles;

const SettingsDashboard = () => {
  const { t } = useTranslation();
  const { tab } = useParams(); // Get 'tab' from the URL
  const Navigate = useNavigate();
  const appSliceInfo = useSelector((appSlice) => appSlice.appPrivileges);

  const navItems = [
    { id: "general", label: t("General (Super admin)") },
    { id: "banner", label: t("Banner (Super admin)") }
  ];

  // If tab is not valid or undefined, navigate to "general" tab by default
  const activeTab = tab && navItems.find((item) => item.id === tab) ? tab : "general";

  // Handle tab click
  const handleTabClick = (id) => {
    Navigate(`/site-settings/${id}`);
  };

  // If the tab is invalid or missing, manually navigate to the "general" tab
  if (!tab) {
    Navigate(`/site-settings/general`);
  }

  const homeNavigation = () => {
    Navigate("/");
    document.title = appSliceInfo.siteTitle;
  }

  // Render content based on the active tab
  const changeTab = () => {
    switch (activeTab) {
      case "general":
        return <GeneralSettingsPage />;
      case "banner":
        return <BannerSettingsPage />;
      default:
        return <div>{t("PageNotFound")}</div>;
    }
  };

  return (
    <>
      <HvContainer className={classes.appBorder} disableGutters>
        <div id={"header-bar"} className={classes.headerBarContent}>
          <Breadcrumbs separator={<Forwards />} fontSize="medium" aria-label="breadcrumb" id="breadcrumbs-forward">
            <HvButton
              className={classes.homeButton}
              onClick={homeNavigation}
              variant="secondaryGhost"
              startIcon={<Home />}
              id="home-icon"
            />
            <HvTypography className={classes.displayBanner} variant="highlight" id={"banner-settings"}>
              <Settings id="gridstar-setting-logo" />
              {t("BannerSettings")}
            </HvTypography>
          </Breadcrumbs>
        </div>
      </HvContainer>
      <div className={classes.dashboard}>
        {/* Vertical Navigation */}
        <HvVerticalNavigation className={classes.navigationWidth}>
          <HvVerticalNavigationTree
            defaultExpanded
            selected={activeTab}
            onChange={(event, data) => handleTabClick(data.id)}
            data={navItems}
          />
        </HvVerticalNavigation>

        {/* Right-side Content  make it renderTab*/}
        <div className={classes.content}>{changeTab()}</div>
      </div>
    </>
  );
};

export default React.memo(SettingsDashboard);

