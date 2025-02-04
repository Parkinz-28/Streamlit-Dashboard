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
  Home
} from "@hitachivantara/uikit-react-icons";
import { useDispatch } from "react-redux";
import ROUTECONSTANT from "@core/routeConstants";
//import { onHomeClicked } from "@pages/workflowManagement/workspaceManagementSlice";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { css } from "@emotion/css";
import { useNavigate } from 'react-router-dom';

const styles = {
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
};

const StudyHeader = () => {

  const dispatch = useDispatch();
  const { t } = useTranslation();
  const Navigate = useNavigate();

  const redirectToAllProject = () => {
    Navigate(`/${ROUTECONSTANT.PROJECT}`);
    //dispatch(onHomeClicked(true));
  };

  return (
    <HvContainer className={styles.appBorder} disableGutters={true}>
      <div id="header-bar" className={styles.headerBarContent}>
        <Breadcrumbs separator={<Forwards />} fontSize="small" aria-label="breadcrumb">
          <HvButton onClick={() => redirectToAllProject()} variant="secondaryGhost">
            <Home />
          </HvButton>
          <div>
            <HvTypography
              className={styles.displayStudyConfiguration}
              variant="highlight"
              id="study-management"
            >
              <img alt="study-icon" src={ICONS.WRENCH} className={styles.breadcrumbsIcon}/>
              <HvTypography variant="highlight" id="short-name" className={styles.shortName}>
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