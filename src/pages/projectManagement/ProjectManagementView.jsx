import React, { Fragment } from "react";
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
} from "@hitachivantara/uikit-react-core";
import { Cards, Filters, List, Add } from "@hitachivantara/uikit-react-icons";
import { projectListDisplayType } from "../../core/enums";
import ProjectsGridView from "./components/projectsGridView/ProjectsGridView";
import ProjectsListView from "./components/projectsListView/ProjectsListView";

const useStyles = makeStyles((theme) => ({
  rightBase: { display: 'flex', justifyContent: 'flex-end' },
  topPadding: { padding: "1% 1%" },
  buttonMargin: { marginRight: '2.5%' }
}));


function ProjectManagementView({ projectName, projectType }) {
  const { projectDisplayType, listOfProjects, setListOfProjects, onProjectDisplayTypeChange } = useProjectManagement();
  const { t } = useTranslation();
  const styling = useStyles();

  return (
    <HvContainer>
      <HvGrid container className={styling.topPadding}>
        <HvGrid item lg={6}>
          <HvTypography variant="sTitle">
            {t('Project')} {listOfProjects.length === 0 ? "" : `( ${listOfProjects.length} )`}
          </HvTypography>
        </HvGrid>
        <HvGrid item lg={6} className={styling.rightBase}>
          <HvButton startIcon={<Add color="white" />} category="primary" className={styling.buttonMargin}> {t('NewProject')}</HvButton>
          <HvInput type="search" placeholder="Search" />
          <HvButton icon><Filters /></HvButton>
          <HvMultiButton>
            <HvButton key="1" selected={projectDisplayType === projectListDisplayType.Grid} onClick={() => { onProjectDisplayTypeChange(projectListDisplayType.Grid) }} icon><Cards /></HvButton>
            <HvButton key="2" disabled selected={projectDisplayType === projectListDisplayType.List} onClick={() => { onProjectDisplayTypeChange(projectListDisplayType.List) }} icon><List /></HvButton>
          </HvMultiButton>
        </HvGrid>
      </HvGrid>
      <HvGrid item lg={12}>
        {projectDisplayType === "Grid" ? <ProjectsGridView /> : <ProjectsListView />}
      </HvGrid>
    </HvContainer>

  );
};


ProjectManagementView.propTypes = {

}

ProjectManagementView.defaultProps = {

}


export default ProjectManagementView;