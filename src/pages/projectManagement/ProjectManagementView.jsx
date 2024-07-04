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
  HvDropdown
} from "@hitachivantara/uikit-react-core";
import { Filters, Add } from "@hitachivantara/uikit-react-icons";

import useProjectManagement from "./useProjectManagement";
import { ROLE_PRIVILEGES } from "@core/constants";
import TagFilters from "@components/tagFilters/Filters";
import { CreateNewProject } from "./components";
import Projects from "./components/projects/Projects";
import { ICONS } from "@assets/icons/icons";
import { checkPrivileges } from "@core/utilities/privileges";

function ProjectManagementView(props) {
  const {
    projectDisplayType,
    open,
    handleCreateProjectDialog,
    searchProjects,
    allProjectsData,
    initialDisplay,
    searchDisplay,
    changeDetector,
    openFilterComponent,
    display,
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
    selectOption,
    filterStatusDetails,
    roles,
    getAllProjectNum
  } = useProjectManagement();
  const { t } = useTranslation();
  const useStyles = makeStyles((theme) => ({
    container: {
      borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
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
    filterStyles: { 
      marginTop: "6px",
    },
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
      width: "150px",
      marginLeft: "8px",
      marginRight: "8px"
     },
     filterDropDown:{
      width: "auto",
      minWidth:"122px",
      borderRadius:"2px",
      height:'32px',
      padding: '0px 0px 0px 8px',
      "& .HvBaseDropdown-header" : {
        border:"none"
      },
      "& .HvBaseDropdown-header:hover" : {
        border: "none",
        background: "#41414133" 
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
      marginRight: "16px", 
      padding: 0,
      minWidth: 2,
    },
    createSpace:{
      marginRight:"7px"
    }
  }));

  const styling = useStyles();
  const dropdownValues = [
    { label: t("Recent"), value: t("Recent") },
    { label: t("Alphabetical"), value: t("Alphabetical") }
  ];

  const filterProectsValues = [
    { label: t("Project"), value: t("Project"), selected:true },
    { label: t("Archived projects"), value: t("Archived projects") }
  ];
  return (
    <>
      <HvContainer className={styling.container}>
        <HvGrid container>
          <HvGrid xs={12} sm={6} item>
            <div className = {styling.projectCount}>
              <HvDropdown
                className={styling.filterDropDown}
                classes={{
                  rootList: styling.dropdownListContainer,
                }}
                values={filterProectsValues.map(item => 
                  ({
                  label: item.label,
                  value: item.value,
                  selected: item.value === selectOption,
                })
                )}          
                onChange={handleChange} 
                singleSelectionToggle={false}
              />
              {initialDisplay ? (
                allProjectsData?.search_projects.length === 0 ||
                allProjectsData === undefined ? (
                  ""
                ) : (
                  <HvTypography id="projectLength" variant="sTitle">
                    ({getAllProjectNum()})
                  </HvTypography>
                )
              ) : allProjectsLoading ? (
                ""
              ) : allProjectsData?.search_projects.length === 0 ? (
                ""
              ) : (
                <HvTypography  id="projectLength" variant="sTitle">
                  ({allProjectsData?.search_projects.length})
                </HvTypography>
              )}
            </div>
          </HvGrid>
          <HvGrid item xs={12} sm={6} className={styling.rightBase}>
             { checkPrivileges(roles, ROLE_PRIVILEGES.CREATE_PRIVATE_PROJECT) ? (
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
            <HvDropdown
            className={styling.dropdownList}
            hasTooltips={true}
            variableWidth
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
      </HvContainer>
      <HvGrid
      item
      lg={12}
      className={styling.filterStyles}
      >
      {display && (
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
      </HvGrid>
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
            searchValue={searchValue}
            display={display}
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
