import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import {
  HvButton,
  HvContainer,
  HvGrid,
  HvInput,
  HvTypography,
  HvDropdown,
} from "@hitachivantara/uikit-react-core";
import { Filters, Add } from "@hitachivantara/uikit-react-icons";

import useProjectManagement from "./useProjectManagement";
import { ARCHIVED_PROJECTS, ROLE_PRIVILEGES } from "@core/constants";
import TagFilters from "@components/tagFilters/Filters";
import { CreateNewProject } from "./components";
import Projects from "./components/projects/Projects";
import { ICONS } from "@assets/icons/icons";
import { checkPrivileges } from "@core/utilities/privileges";

function ProjectManagementView(props) {
  const {
    projectDisplayType,
    openCreateProjectDialog,
    handleCreateProjectDialog,
    searchProjects,
    allProjectsData,
    initialDisplay,
    searchDisplay,
    changeDetector,
    openFilterComponent,
    displayFilters,
    applyFilterData,
    setApplyFilterData,
    searchValue,
    usersData,
    stateData,
    projectsTagData,
    displayClearAll,
    isPinnedClicked,
    setIsPinnedClicked,
    allProjectsLoading,
    allProjectsCalled,
    allProjectsRefetch,
    handleChange,
    selectProjectSortingPrefrence,
    filterStatusDetails,
    roles,
    handleProjectTypeChange,
    selectProjectTypeOption
  } = useProjectManagement();
  const { t } = useTranslation();
  const useStyles = makeStyles((theme) => ({
    container: {
      padding: "15px 20px 0px 20px",
      backgroundColor: theme.hv.palette.atmosphere.atmo2,
    },
    rightBase: {
      display: "flex",
      justifyContent: "flex-end",
    },
    buttonMargin: {
      margin: "0px 10px",
    },
    containerStyling: {
      padding: "0",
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
    filterContainerStyling: {
      zIndex: "9",
      background: `${theme.hv.palette.atmosphere.atmo2}`,
    },
    filterStyles: { paddingBottom: "10px" },
    filterIcon: {
      marginRight: "12px",
      backgroundColor: `${
        displayClearAll ? theme.hv.palette.viz.sequential.cviz1_200 : ""
      }`,
    },
    projectCount:{
      display: "flex"
    },
    dropdownList: {
      width: "120px",
      marginLeft: "8px",
      marginRight: "8px"
     },
    splitter: {
      borderLeft: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
      marginRight: "16px", 
      padding: 0,
      minWidth: 2,
    },
    createSpace:{
      marginRight:"7px"
    }
  }));

  const styling = useStyles();
  const projectSortingDropdownOptions = [
    { label: t("Recent"), value: t("Recent") },
    { label: t("Alphabetical"), value: t("Alphabetical") }
  ];
  const projectDropdownValues = [
    { label: t("Projects"), value: t("Projects") },
    { label: t("Archived Projects"), value: t("Archived Projects") }
  ];

  return (
    <>
      <HvContainer className={styling.container}>
        <HvGrid container className={styling.filterStyles}>
          <HvGrid xs={6} item>
            <div className = {styling.projectCount}>
              <HvTypography className={styling.createSpace} id="projectTitle" variant="sTitle">
                <HvDropdown
                  className={styling.dropdownList}
                  hasTooltips={true}
                  values={projectDropdownValues.map(item =>
                  ({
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
             { checkPrivileges(roles, ROLE_PRIVILEGES.CREATE_PRIVATE_PROJECT) &&  selectProjectTypeOption !== ARCHIVED_PROJECTS ? (
              <HvButton
                startIcon={<Add color="white" />}
                category="primary"
                onClick={() => {
                  handleCreateProjectDialog(true);
                }}
                id="newProject"
              >
                {" "}
                {t("NewProject")}
              </HvButton>
            ) : (
              ""
            )}
            {openCreateProjectDialog && (
              <CreateNewProject
                open={openCreateProjectDialog}
                handleCreateProjectDialog={handleCreateProjectDialog}
                allProjectsRefetch={allProjectsRefetch}
              />
            )}
            <HvInput
              id="search"
              type="search"
              value={searchValue}
              placeholder="Search"
              onEnter={searchProjects}
              onChange={changeDetector}
              className={styling.buttonMargin}
            />
            <HvButton icon className={styling.filterIcon}>
              <Filters id="filterIcon" onClick={openFilterComponent} />
            </HvButton>
            <HvTypography className={styling.splitter}></HvTypography>
            <img alt = {""} src={ICONS.SORT} />
            <HvDropdown
            className={styling.dropdownList}
            hasTooltips={true}
            values={projectSortingDropdownOptions.map(item => 
              ({
              label: item.label,
              value: item.value,
              selected: item.value === selectProjectSortingPrefrence
            })
            )}          
            onChange={handleChange} 
            singleSelectionToggle={false}
            />
          </HvGrid>
        </HvGrid>
        {displayFilters && (
          <TagFilters
            users={usersData?.search_users_for_assigned_roles}
            states={stateData}
            projectTags={projectsTagData?.view_project_tags}
            applyFilterData={applyFilterData}
            setApplyFilterData={setApplyFilterData}
            displayClearAll={displayClearAll}
            studyTags={props.studyTags}
          />
        )}
      </HvContainer>
      <HvGrid
        item
        lg={12}
        className={`${
          displayFilters ? styling.gridItemFilterPadding : styling.gridItemtopPadding
        }`}
      >
        {projectDisplayType === "Grid" ? (
          <Projects
            initialDisplay={initialDisplay}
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
          />
        ) : (
          ""
        )}
      </HvGrid>
    </>
  );
}

ProjectManagementView.propTypes = {
  studyTags: PropTypes.array,
};

ProjectManagementView.defaultProps = {
  studyTags: [],
};

export default React.memo(ProjectManagementView);
