import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import useProjectManagement from "./useProjectManagement";
import { PRIVILEGES } from "./../../core/constants";
import PropTypes from "prop-types";
import {
  HvButton,
  HvContainer,
  HvGrid,
  HvInput,
  HvTypography,
  HvDropdown,
} from "@hitachivantara/uikit-react-core";
import TagFilters from "../../components/tagFilters/Filters";
import { Filters, Add } from "@hitachivantara/uikit-react-icons";
import { CreateNewProject } from "./components";
import Projects from "./components/projects/Projects";
import { SnackBarView } from "../../components";
import { ICONS } from "assets/icons/icons";

function ProjectManagementView(props) {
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
    searchValue,
    applicationRoles,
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
    selectOption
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
  }));

  const styling = useStyles();
  const dropdownValues = [
    { label: t("Recent"), value: t("Recent") },
    { label: t("Alphabetical"), value: t("Alphabetical") }
  ];

  return (
    <>
      <HvContainer className={styling.container}>
        <HvGrid container className={styling.filterStyles}>
          <HvGrid xs={6} item>
            <HvTypography id="projectTitle" variant="sTitle">
              {t("Projects")}{" "}
              {initialDisplay ? (
                allProjectsData?.search_projects.length === 0 ||
                allProjectsData === undefined ? (
                  ""
                ) : (
                  <HvTypography id="projectLength" variant="xTitle">
                    ({allProjectsData?.search_projects.length})
                  </HvTypography>
                )
              ) : loadingSearchProjects ? (
                ""
              ) : dataSearchProjects?.project.length === 0 ? (
                ""
              ) : (
                <HvTypography variant="xTitle" id="projectLength">
                  ({dataSearchProjects?.project.length})
                </HvTypography>
              )}
            </HvTypography>
          </HvGrid>
          <HvGrid item xs={6} className={styling.rightBase}>
            {applicationRoles &&
            applicationRoles[0]?.privileges.includes(
              PRIVILEGES.APPLICATION.NEW_PROJECT
            ) ? (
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
            {open && (
              <CreateNewProject
                open={open}
                handleCreateProjectDialog={handleCreateProjectDialog}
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
            <img src={ICONS.SORT} />
            <HvDropdown
            className={styling.dropdownList}
            values={dropdownValues.map(item => 
              ({
              label: item.label,
              value: item.value,
              selected: item.value === selectOption
            })
            )}          
            onChange={handleChange} 
            singleSelectionToggle={false}
            />
          </HvGrid>
        </HvGrid>
        {display ? (
          <TagFilters
            users={usersData?.search_users_for_assigned_roles}
            states={stateData}
            projectTags={projectsTagData?.view_project_tags}
            applyFilterData={applyFilterData}
            setApplyFilterData={setApplyFilterData}
            displayClearAll={displayClearAll}
            studyTags={props.studyTags}
          />
        ) : (
          ""
        )}
      </HvContainer>
      <HvGrid
        item
        lg={12}
        className={`${
          display ? styling.gridItemFilterPadding : styling.gridItemtopPadding
        }`}
      >
        {projectDisplayType === "Grid" ? (
          <Projects
            initialDisplay={initialDisplay}
            searchDisplay={searchDisplay}
            dataSearchProjects={dataSearchProjects}
            loadingSearchProjects={loadingSearchProjects}
            searchValue={searchValue}
            display={display}
            isPinnedClicked={isPinnedClicked}
            setIsPinnedClicked={setIsPinnedClicked}
            allProjectsData={allProjectsData}
            allProjectsLoading={allProjectsLoading}
            displayClearAll={displayClearAll}
            allProjectsCalled={allProjectsCalled}
            allProjectsRefetch={allProjectsRefetch}
          />
        ) : (
          ""
        )}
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
}

ProjectManagementView.propTypes = {
  studyTags: PropTypes.array,
};

ProjectManagementView.defaultProps = {
  studyTags: [],
};

export default ProjectManagementView;
