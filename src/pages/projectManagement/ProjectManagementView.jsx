import React, { useState, useRef } from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import useProjectManagement from "./useProjectManagement";
import { PROJECT } from "./../../core/constants";

import {
  HvButton,
  HvContainer,
  HvGrid,
  HvInput,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import TagFiltersView from "../../components/tagFilters/TagFiltersView";
import { Filters, Add } from "@hitachivantara/uikit-react-icons";
import { CreateNewProject } from "./components";
import Projects from "./components/projects/Projects"
import { SnackBarView } from "../../components";

const useStyles = makeStyles((theme) => ({
  container: {
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    padding: '15px 20px 15px 20px',
    backgroundColor: theme.hv.palette.atmosphere.atmo1
  },
  rightBase: {
    display: "flex",
    justifyContent: "flex-end"
  },
  buttonMargin: {
    marginRight: "2.5%"
  },
  containerStyling: {
    padding: '0'
  },
  gridItemtopPadding: {
    paddingTop: "10px",
    overflowY: "auto",
    overflowX: "hidden",
  },
  gridItemFilterPadding: {
    paddingTop: "10px",
    overflowY: "auto",
    overflowX: "hidden",
  },
  panelStyling: {
    zIndex: "9",
    background: `${theme.hv.palette.atmosphere.atmo2}`,
  },
  panelStyling: { position: "fixed", zIndex: "9", background: `${theme.hv.palette.atmosphere.atmo2}`, padding: "10px 0 5px 0", maxWidth: "99%" },
  filterContainerStyling: { position: "fixed", zIndex: "9", background: `${theme.hv.palette.atmosphere.atmo2}`, padding: "5px 0", marginTop: "45px", maxWidth: "99%" }
}));


function ProjectManagementView({ projectName, projectType }) {

  const {
    projectDisplayType,
    open,
    handleCreateProjectDialog,
    openSnack,
    variant,
    snackMessage,
    handleSnackClose,
    searchProjects,
    allProjectsData,
    initialDisplay,
    searchDisplay,
    dataSearchProjects,
    loadingSearchProjects,
    changeDetector,
    openFilterComponent,
    display,
    applyFilterData,
    setApplyFilterData,
    selectedTagName,
    setSelectedTagName,
    searchValue,
    refetchSearchProjects,
    projectRoles,
    applicationRoles,
    isPinnedClicked,
    setIsPinnedClicked
  } = useProjectManagement();
  const { t } = useTranslation();
  const styling = useStyles();

  return (
    <>
      <HvContainer className={styling.container}>
        <HvGrid container>
          <HvGrid xs={6} item>
            <HvTypography id="projectTitle" variant="sTitle">
              {t("Projects")}{" "}
              {initialDisplay ? allProjectsData?.search_projects.length === 0 || allProjectsData === undefined ? "" : <HvTypography id="projectLength" variant="xTitle">({allProjectsData?.search_projects.length})</HvTypography> :
                loadingSearchProjects ? "" : dataSearchProjects?.project.length === 0 ? "" : <HvTypography variant="xTitle" id="projectLength">({dataSearchProjects?.project.length})</HvTypography>}
            </HvTypography>
          </HvGrid>
          <HvGrid item xs={6} className={styling.rightBase}>
            {applicationRoles && applicationRoles[0]?.privileges.includes(t("NewProjectCreator")) ? <HvButton
              startIcon={<Add color="white" />}
              category="primary"
              className={styling.buttonMargin}
              onClick={() => {
                handleCreateProjectDialog(true);
              }}
              id="newProject"
            >
              {" "}
              {t("NewProject")}
            </HvButton> : ""}
            {open && (
              <CreateNewProject
                open={open}
                handleCreateProjectDialog={handleCreateProjectDialog}
              />
            )}
            <HvInput id="search" type="search" placeholder="Search" onEnter={searchProjects} onChange={changeDetector} />
            <HvButton icon>
              <Filters id="filterIcon" onClick={openFilterComponent} />
            </HvButton>
          </HvGrid>
        </HvGrid >
        {display ? <HvContainer className={styling.containerStyling}>
          <TagFiltersView selectedTagName={selectedTagName} setSelectedTagName={setSelectedTagName} applyFilterData={applyFilterData}
            setApplyFilterData={setApplyFilterData} pageName={PROJECT} className={styling.tagFilterView} showUsers={true} showDate={true} showProjectTags={true} />
        </HvContainer > : ""}
      </HvContainer>
      <HvGrid item lg={12} className={`${display ? styling.gridItemFilterPadding : styling.gridItemtopPadding}`}>
        {projectDisplayType === "Grid" ? <Projects initialDisplay={initialDisplay} searchDisplay={searchDisplay} dataSearchProjects={dataSearchProjects} loadingSearchProjects={loadingSearchProjects} searchValue={searchValue} display={display} isPinnedClicked={isPinnedClicked} setIsPinnedClicked={setIsPinnedClicked} allProjectsData={allProjectsData} /> : ""}
      </HvGrid>
      <SnackBarView
        id="snackBar"
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
    </>
  );
};

ProjectManagementView.propTypes = {

}

ProjectManagementView.defaultProps = {

}


export default ProjectManagementView;