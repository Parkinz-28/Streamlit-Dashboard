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
  HvSnackbar,
  HvPanel
} from "@hitachivantara/uikit-react-core";
import { Cards, Filters, List, Add } from "@hitachivantara/uikit-react-icons";
import { projectListDisplayType } from "../../core/enums";
import { CreateNewProject } from "./components";
import Projects from "./components/projects/Projects"
import { SnackBarView } from "../../components";

const useStyles = makeStyles((theme) => ({
  rightBase: { display: "flex", justifyContent: "flex-end" },
  topPadding: { paddingTop: "10px" },
  buttonMargin: { marginRight: "2.5%" },
  containerStyling: { padding: "0% 0%" },
  gridItemtopPadding: {
    paddingTop: "45px", height: "calc(100vh - 45px)", overflowY: "auto", overflowX: "hidden",
  },
  gridItemFilterPadding: {
    paddingTop: "80px", height: "calc(100vh - 80px)", overflowY: "auto", overflowX: "hidden",
  },
  panelStyling: { position: "fixed", zIndex: "9", background: `${theme.hv.palette.atmosphere.atmo2}`, padding: "10px 0 5px 0", maxWidth: "99%" },
  filterContainerStyling: { position: "fixed", zIndex: "9", background: `${theme.hv.palette.atmosphere.atmo2}`, padding: "5px 0", marginTop: "45px", maxWidth: "99%" }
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
    searchProjects,
    allProjectsData,
    initialDisplay,
    searchDisplay,
    dataSearchProjects,
    loadingSearchProjects,
    changeDetector,
    openFilterComponent,
    display,
    searchValue
  } = useProjectManagement();
  const { t } = useTranslation();
  const styling = useStyles();

  return (
    <HvContainer className={styling.containerStyling}>
      <HvContainer className={styling.panelStyling}>
        <HvGrid container>
          <HvGrid item xs={6}>
            <HvTypography variant="sTitle">
              {t("Projects")}{" "}
              {initialDisplay ? allProjectsData?.search_projects.length === 0 || allProjectsData === undefined ? "" : <HvTypography variant="xTitle">({allProjectsData?.search_projects.length})</HvTypography> :
                loadingSearchProjects ? "" : dataSearchProjects?.project.length === 0 ? "" : <HvTypography variant="xTitle">({dataSearchProjects?.project.length})</HvTypography>}
            </HvTypography>
          </HvGrid>
          <HvGrid item xs={6} className={styling.rightBase}>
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
            <HvInput type="search" placeholder="Search" onEnter={searchProjects} onChange={changeDetector} />
            <HvButton icon>
              <Filters onClick={openFilterComponent} />
            </HvButton>
          </HvGrid>
        </HvGrid>
      </HvContainer>
      {display ? <HvContainer width="100%" height="45px" className={styling.filterContainerStyling}><HvButton icon><Add /></HvButton></HvContainer> : ""}
      <HvGrid item lg={12} className={`${display ? styling.gridItemFilterPadding : styling.gridItemtopPadding}`}>
        {projectDisplayType === "Grid" ? <Projects initialDisplay={initialDisplay} searchDisplay={searchDisplay} dataSearchProjects={dataSearchProjects} loadingSearchProjects={loadingSearchProjects} searchValue={searchValue} /> : ""}
      </HvGrid>
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
    </HvContainer >
  );
};


ProjectManagementView.propTypes = {

}

ProjectManagementView.defaultProps = {

}


export default ProjectManagementView;