import React from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import useProjectManagement from "./useProjectManagement";
import {
  HvButton,
  HvContainer,
  HvGrid,
  HvInput,
  HvMultiButton,
  HvTypography,
  HvSnackbar
} from "@hitachivantara/uikit-react-core";
import { Cards, Filters, List, Add } from "@hitachivantara/uikit-react-icons";
import { projectListDisplayType } from "../../core/enums";
import { CreateNewProject } from "./components";
import { SNACKBAR_AUTO_HIDE_DURATION, SNACKBAR_TRANSITION_DURATION } from "../../core/constants";
import Projects from "./components/projects/Projects"

const useStyles = makeStyles((theme) => ({
  rightBase: { display: "flex", justifyContent: "flex-end" },
  topPadding: { padding: "0 1%" },
  buttonMargin: { marginRight: "2.5%" },
  containerStyling: { padding: "0% 0%", marginTop: "35px" },
  gridItemtopPadding: { paddingTop: "15px !important" },
}));


function ProjectManagementView({ projectName, projectType }) {
  const {
    projectDisplayType,
    listOfProjects,
    onProjectDisplayTypeChange,
    open,
    handleCreateProjectDialog,
    openSnack,
    variant,
    snackMessage,
    handleSnackClose,
    allProjectsData,
  } = useProjectManagement();
  const { t } = useTranslation();
  const styling = useStyles();

  return (
    <HvContainer className={styling.containerStyling}>
      <HvGrid container className={styling.topPadding}>
        <HvGrid item lg={6} className={styling.gridItemtopPadding}>
          <HvTypography variant="sTitle">
            {t("Projects")}{" "}
            {(allProjectsData && allProjectsData.search_projects.length === 0) || allProjectsData === undefined ? "" : `( ${allProjectsData && allProjectsData.search_projects.length} )`}
          </HvTypography>
        </HvGrid>
        <HvGrid item lg={6} className={styling.rightBase}>
          <HvButton
            startIcon={<Add color="white" />}
            category="primary"
            className={styling.buttonMargin}
            onClick={() => {
              handleCreateProjectDialog(true);
            }}
          >
            {" "}
            {t("NewProject")}
          </HvButton>

          {open && (
            <CreateNewProject
              open={open}
              handleCreateProjectDialog={handleCreateProjectDialog}
            />
          )}
          <HvInput type="search" placeholder="Search" />
          <HvButton icon>
            <Filters />
          </HvButton>
        </HvGrid>
      </HvGrid>
      <HvGrid item lg={12}>
        {projectDisplayType === "Grid" ? <Projects /> : ""}
      </HvGrid>
      <HvSnackbar
            open={openSnack}
            variant={variant}
            showIcon
            label={snackMessage}
            onClose={handleSnackClose}
            transitionDuration={SNACKBAR_TRANSITION_DURATION}
            autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION}
            offset={0}
          />
    </HvContainer>
  );
};


ProjectManagementView.propTypes = {

}

ProjectManagementView.defaultProps = {

}


export default ProjectManagementView;