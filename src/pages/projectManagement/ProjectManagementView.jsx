import React from "react";
import { useTranslation } from "react-i18next";
import {
  HvButton,
  HvContainer,
  HvGrid,
  HvInput,
  HvTypography,
  HvDropdown,
  theme
} from "@hitachivantara/uikit-react-core";
import { Filters, Add } from "@hitachivantara/uikit-react-icons";

import useProjectManagement from "./useProjectManagement";
import TagFilters from "@components/tagFilters/Filters";
import { CreateNewProject } from "./components";
import Projects from "./components/projects/Projects";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData } from "@core/controlAccessIds";
import { css } from "@emotion/css";
import useControlPermissionService from "@core/controls/useControlPermissionService";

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
  const styles = {
    container: css({
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
      backgroundColor: theme.colors.atmo1,
      padding: "16px !important",
    }),
    rightBase: css({
      display: "flex",
      justifyContent: "flex-end",
      gap: "8px"
    }),
    buttonMargin: css({
      width: "210px",
      height: "32px"
    }),
    containerStyling: css({
      padding: "0",
    }),
    gridItemtopPadding: css({
      paddingTop: "10px",
      overflowY: "auto",
      overflowX: "hidden",

      "& .HvEmptyState-root": {
        height: "50%"
      }
    }),
    gridItemFilterPadding: css({
      overflowY: "auto",
      overflowX: "hidden",
    }),
    panelStyling: css({
      zIndex: "9",
      background: theme.colors.atmo2,
    }),
    filterContainerStyling: css({
      zIndex: "9",
      background: theme.colors.atmo2,
    }),
    filterIcon: css({
      "& svg .color0": {
        fill: displayClearAll ? theme.colors.primary_80 : theme.colors.secondary, //acce8 is used erlier but have issue
      },
      backgroundColor: `${
        displayClearAll ? theme.colors.primary_20 : "" /// replacement for cviz2 color
      }`,
    }),
    projectCount:css({
      display: "flex"
    }),
    dropdownList: css({
      width: "auto",
     }),
     filterDropDown:css({
      width: "auto",
      height:'32px',
      "& .HvBaseDropdown-header" : {
        border:"none",
      },
      "& .HvBaseDropdown-header:hover" : {
        border: "none",
        background: theme.colors.containerBackgroundHover
      },
      "& .HvDropdown-placeholder" : {
        fontFamily: "Open Sans",
        fontSize: "20px",
        fontWeight: "400",
        lineHeight: "30px",
        letterSpacing: "0.36px",
        textAlign: "left"
      }
     }),
    createSpace:css({
      marginRight:"7px"
    })
  };

  const styling = styles;
  const appStyles = defaultAppStyles;
  const projectSortingDropdownOptions = [
    { label: t("Recent"), value: t("Recent") },
    { label: t("Alphabetical"), value: t("Alphabetical") }
  ];
  const projectDropdownValues = [
    { id:"projects", label: t("Projects"), value: t("Projects") },
    { id:"archived-projects",label: t("Archived Projects"), value: t("Archived Projects") }
  ];
  const { getControlPermissionWithoutContextOutdated }=useControlPermissionService();
  const hasAccessPermissionNewProjectBtn = getControlPermissionWithoutContextOutdated(AccessData.newProject.accessId);
  
  return (
    <>
      <HvContainer className={styling.container}>
        <HvGrid container >
          <HvGrid xs={12} sm={2} md={2} lg={2} item>
            <div className = {styling.projectCount}>
              <HvTypography className={styling.createSpace} id="projectTitle" variant="sTitle">
                <HvDropdown
                  id="Project-type"
                   className={styling.filterDropDown}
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
                  variableWidth
                />
              </HvTypography>
            </div>
          </HvGrid>
          <HvGrid item xs={12} sm={10} md={10} lg={10} className={styling.rightBase}>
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
            {displayNewProjectButton && hasAccessPermissionNewProjectBtn && (
              <HvButtonWrapper
                startIcon={<Add color="white" />}
                variant="primary"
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

ProjectManagementView.propTypes = {};

export default React.memo(ProjectManagementView);
