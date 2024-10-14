import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {
  HvButton,
  HvContainer,
  HvGrid,
  HvInput,
  HvTypography,
  HvDropdown
} from "@hitachivantara/uikit-react-core";
import { Filters, Add } from "@hitachivantara/uikit-react-icons";

import useProjectManagement from "./useProjectManagement";
import TagFilters from "@components/tagFilters/Filters";
import { CreateNewProject } from "./components";
import Projects from "./components/projects/Projects";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData } from "@core/controlAccessIds";

function ProjectManagementView() {
  const {
    projectDisplayType,
    openCreateProjectDialog,
    handleCreateProjectDialog,
    searchProjects,
    allProjectsData,
    searchDisplay,
    changeDetector,
    openFilterComponent,
    displayFilters,
    applyFilterData,
    setApplyFilterData,
    searchValue,
    displayClearAll,
    isPinnedClicked,
    setIsPinnedClicked,
    allProjectsLoading,
    allProjectsCalled,
    allProjectsRefetch,
    handleChange,
    filterStatusDetails,
    handleProjectTypeChange,
    selectProjectTypeOption,
    getSortingOptionFromLocalStorage,
    assignedToYouProjectsRefetch,
    allAssignedToYouProjectsData,
    assignedToYouProjectsCalled,
    assignedToYouProjectsLoading,
    displayNewProjectButton,
    allPinnedProjectsLoading,
    allPinnedProjectsData
  } = useProjectManagement();
  const { t } = useTranslation();
  const useStyles = makeStyles((theme) => ({
    container: {
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
      padding: "16px",
    },
    dropdownListContainer: {
        minWidth: "165px",
    },
    rightBase: {
      display: "flex",
      justifyContent: "flex-end",
    },
    buttonMargin: {
      margin: "0px 10px",
      width: "210px",
      height: "32px"
    },
    containerStyling: {
      padding: "0",
    },
    gridItemtopPadding: {
      paddingTop: "10px",
      overflowY: "auto",
      overflowX: "hidden",

      "& .HvEmptyState-root": {
        height: "50%"
      }
    },
    gridItemFilterPadding: {
      overflowY: "auto",
      overflowX: "hidden",
    },
    panelStyling: {
      zIndex: "9",
      background: `${theme.hv.palette.atmosphere.atmo2}`,
    },
    filterContainerStyling: {
      zIndex: "9",
      background: `${theme.hv.palette.atmosphere.atmo2}`,
    },
    filterIcon: {
      marginRight: "8px",
      "& svg .color0": {
        fill: displayClearAll ? theme.hv.palette.accent.acce8 : theme.hv.palette.accent.acce1,
      },
      backgroundColor: `${
        displayClearAll ? theme.hv.palette.viz.sequential.cviz2 : ""
      }`,
    },
    projectCount:{
      display: "flex"
    },
    dropdownList: {
      width: "150px",
      marginLeft: "8px",
     },
     filterDropDown:{
      width: "auto",
      borderRadius:"2px",
      height:'32px',
      "& .HvBaseDropdown-header" : {
        border:"none",
        "& .HvBaseDropdown-selection" : {
          paddingLeft:"8px"
        }

      },
      "& .HvBaseDropdown-header:hover" : {
        border: "none",
        background: "rgba(65, 65, 65, 0.2)" 
      },
      "& .HvDropdown-placeholder" : {
        fontFamily: "Open Sans",
        fontSize: "20px",
        fontWeight: "400",
        lineHeight: "30px",
        letterSpacing: "0.36px",
        textAlign: "left"
      }
     },
    splitter: {
      borderLeft: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
      padding: 0,
      minWidth: 2,
    },
    createSpace:{
      marginRight:"7px"
    }
  }));

  const styling = useStyles();
  const appStyles = defaultAppStyles();
  const projectSortingDropdownOptions = [
    { label: t("Recent"), value: t("Recent") },
    { label: t("Alphabetical"), value: t("Alphabetical") }
  ];
  const projectDropdownValues = [
    { id:"projects", label: t("Projects"), value: t("Projects") },
    { id:"archived-projects",label: t("Archived Projects"), value: t("Archived Projects") }
  ];

  return (
    <>
      <HvContainer className={styling.container}>
        <HvGrid container>
          <HvGrid xs={12} sm={6} item>
            <div className = {styling.projectCount}>
              <HvTypography className={styling.createSpace} id="projectTitle" variant="sTitle">
                <HvDropdown
                  id="Project-type"
                   className={styling.filterDropDown}
                   classes={{
                     rootList: styling.dropdownListContainer,
                   }}
                  hasTooltips={true}
                  values={projectDropdownValues.map(item =>
                  ({
                    id:item.id,
                    label: item.label,
                    value: item.value,
                    selected: item.value === selectProjectTypeOption
                  })
                  )}
                  onChange={handleProjectTypeChange}
                  singleSelectionToggle={false}
                />
              </HvTypography>
            </div>
          </HvGrid>
          <HvGrid item xs={6} className={styling.rightBase}>
            {displayNewProjectButton && (
               <HvButtonWrapper {...AccessData.newProject}
                startIcon={<Add color="white" />}
                category="primary"
                onClick={() => {
                  handleCreateProjectDialog(true);
                }}
                id="newProject"
              >
                {" "}
                {t("NewProject")}
              </HvButtonWrapper>
            )}
            {openCreateProjectDialog && (
              <CreateNewProject
                open={openCreateProjectDialog}
                handleCreateProjectDialog={handleCreateProjectDialog}
                allProjectsRefetch={allProjectsRefetch}
                assignedToYouProjectsRefetch={assignedToYouProjectsRefetch}
              />
            )}
            <HvInput
              id="searchALLProject"
              type="search"
              value={searchValue}
              placeholder="Search"
              onEnter={searchProjects}
              onChange={changeDetector}
              inputProps={{ autoComplete: "off" }}
              className={`${appStyles.inputDefaultStyle} ${styling.buttonMargin}`}
            />
            <HvButton icon className={styling.filterIcon}>
              <Filters id="filterIcon" onClick={openFilterComponent} />
            </HvButton>
            <HvTypography className={styling.splitter}></HvTypography>
            <HvDropdown
            className={styling.dropdownList}
            hasTooltips={true}
            variableWidth
            id= "projectSortDropDown"
            values={projectSortingDropdownOptions.map(item => 
              ({
              label: item.label,
              value: item.value,
              selected: item.value === getSortingOptionFromLocalStorage()
            })
            )}          
            onChange={handleChange} 
            singleSelectionToggle={false}
            />
          </HvGrid>
        </HvGrid>
      </HvContainer>
      <HvGrid
      item
      lg={12}
      >
        {displayFilters && (
          <TagFilters
            applyFilterData={applyFilterData}
            setApplyFilterData={setApplyFilterData}
            displayClearAll={displayClearAll}
          />
        )}
      </HvGrid>
      <HvGrid
        item
        lg={12}
        className={`${
          displayFilters ? styling.gridItemFilterPadding : styling.gridItemtopPadding
        }`}
      >
        {projectDisplayType === "Grid" ? (
          <Projects
            searchDisplay={searchDisplay}
            searchValue={searchValue}
            displayFilters={displayFilters}
            isPinnedClicked={isPinnedClicked}
            setIsPinnedClicked={setIsPinnedClicked}
            allProjectsData={allProjectsData}
            allProjectsLoading={allProjectsLoading}
            displayClearAll={displayClearAll}
            allProjectsCalled={allProjectsCalled}
            allProjectsRefetch={allProjectsRefetch}
            filterStatusDetails={filterStatusDetails}
            assignedToYouProjectsRefetch={assignedToYouProjectsRefetch}
            allAssignedToYouProjectsData={allAssignedToYouProjectsData}
            assignedToYouProjectsCalled={assignedToYouProjectsCalled}
            assignedToYouProjectsLoading={assignedToYouProjectsLoading}
            allPinnedProjectsLoading={allPinnedProjectsLoading}
            allPinnedProjectsData={allPinnedProjectsData}
          />
        ) : (
          ""
        )}
      </HvGrid>
    </>
  );
}

ProjectManagementView.propTypes = {
};

ProjectManagementView.defaultProps = {
};

export default React.memo(ProjectManagementView);
