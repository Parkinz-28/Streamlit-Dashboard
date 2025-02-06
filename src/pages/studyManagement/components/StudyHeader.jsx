import React from 'react'
import {
  HvContainer,
  HvTypography,
  HvButton,
  theme,
  HvGrid
} from "@hitachivantara/uikit-react-core";
import Breadcrumbs from '@mui/material/Breadcrumbs';
import {
  Forwards,
  Home
} from "@hitachivantara/uikit-react-icons";
import { useDispatch } from "react-redux";
import { onHomeClicked } from "@pages/workflowManagement/workspaceManagementSlice";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { css } from "@emotion/css";

const styles = {
  appBorder: css({
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
    alignItems: "center",
    backgroundColor: theme.colors.atmo1,
    maxWidth: "100%",
    padding: "8px 16px",
    position: "relative",
    zIndex: "1",
  }),
  displayStudyConfiguration: css({
    display: "flex",
    alignItems: "center",
  }),
  shortName: css({
    width: "auto",
  }),
  homeButton:css({
    padding:"0px",
    minWidth:"0px",
  }),
};

const StudyHeader = () => {

  const dispatch = useDispatch();
  const { t } = useTranslation();

  const redirectToAllProject = () => {
    dispatch(onHomeClicked(true));
  };

  return (
    <HvContainer className={styles.appBorder} disableGutters={true}>
      <HvGrid id="study-header-bar">
        <Breadcrumbs separator={<Forwards />} fontSize="small" aria-label="breadcrumb">
          <HvButton onClick={() => redirectToAllProject()} variant="secondaryGhost" className={styles.homeButton}>
            <Home />
          </HvButton>
          <div>
            <HvTypography
              className={styles.displayStudyConfiguration}
              variant="highlightText"
              id="study-management"
            >
              <img alt="study-icon" src={ICONS.WRENCH} className={styles.breadcrumbsIcon}/>
              <HvTypography variant="highlight" id="short-name" className={styles.shortName}>
                {t("StudyManagement.StudyManagementHeader")}
              </HvTypography>
            </HvTypography>
          </div>
        </Breadcrumbs>
      </HvGrid>
    </HvContainer>
  )
}

export default StudyHeader;