import React from 'react'
import {
  HvContainer,
  HvTypography,
  HvButton,
  theme
} from "@hitachivantara/uikit-react-core";
import Breadcrumbs from '@mui/material/Breadcrumbs';
import {
  Forwards,
  Home,
  Tool
} from "@hitachivantara/uikit-react-icons";
import { useDispatch } from "react-redux";
import ROUTECONSTANT from "@core/routeConstants";
//import { onHomeClicked } from "@pages/workflowManagement/workspaceManagementSlice";
import { useTranslation } from "react-i18next";
import { css } from "@emotion/css";
import { useNavigate } from 'react-router-dom';

const styling = {
  appBorder: css({
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
    alignItems: "center",
    backgroundColor: theme.colors.atmo1,
    maxWidth: "100%",
    padding: "16px",
    position: "relative",
    zIndex: "1",
  }),
  headerBarContent: css({
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    "& .MuiBreadcrumbs-separator": {
      marginLeft: "0px",
    },
  }),
  homeButton: css({
    padding: "0px",
    minWidth: "0px",
    "& .HvButton-startIcon": {
      marginLeft: "0px",
    },
  }),
  displayStudyConfiguration: css({
    fontSize: "20px",
    fontWeight: 400,
    lineHeight: "30px",
    color: theme.colors.secondary,
    display: "flex",
    alignItems: "center",
  }),
  shortName: css({
    color: theme.colors.secondary,
    width: "auto",
    fontWeight: 400,
    lineHeight: "30px",
    fontSize: "20px",
    letterSpacing: 0.36,
  }),
  breadcrumbsIcon: css({
    marginRight: "10px",
  }),
}

const StudyHeader = () => {

  const dispatch = useDispatch();
  const { t } = useTranslation();
  const Navigate = useNavigate();

  const redirectToAllProject = () => {
    Navigate(`/${ROUTECONSTANT.PROJECT}`);
    //dispatch(onHomeClicked(true));
  };

  return (
    <HvContainer className={styling.appBorder} disableGutters={true}>
      <div id="header-bar" className={styling.headerBarContent}>
        <Breadcrumbs separator={<Forwards />} fontSize="small" aria-label="breadcrumb">
          <HvButton className={styling.homeButton} onClick={() => redirectToAllProject()} variant="secondaryGhost" startIcon={<Home />} />
          <div>
            <HvTypography
              className={styling.displayStudyConfiguration}
              variant="highlight"
              id="study-management"
            >
              <Tool className={styling.breadcrumbsIcon} />
              <HvTypography variant="highlight" id="short-name" className={styling.shortName}>
                {t("StudyManagement.StudyManagementHeader")}
              </HvTypography>
            </HvTypography>
          </div>
        </Breadcrumbs>
      </div>
    </HvContainer>
  )
}

export default StudyHeader;