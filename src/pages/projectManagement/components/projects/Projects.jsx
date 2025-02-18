import React, {useRef} from "react";
import {
  HvContainer,
  HvEmptyState,
  HvLoading,
  HvSimpleGrid,
  HvTypography,
  HvAccordion,
  theme
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { Info } from "@hitachivantara/uikit-react-icons";
import PropTypes from "prop-types";
import useProjectGridView from "./useProjects";
import InfiniteScroll from "react-infinite-scroll-component";
import { ACTIVE, IS_EXPANDED_PINNED, IS_EXPANDED_ALL, IS_EXPANDED_ASSIGNED, IS_EXPANDED_ALL_ARCHIVED } from "@core/constants";
import { css } from "@emotion/css";

function Projects({
  searchDisplay,
  searchValue,
  displayFilters,
  allProjectsData,
  allProjectsLoading,
  allProjectsCalled,
  allProjectsRefetch,
  assignedToYouProjectsRefetch,
  allAssignedToYouProjectsData,
  assignedToYouProjectsCalled,
  assignedToYouProjectsLoading,
  allPinnedProjectsLoading,
  getSortingOptionFromLocalStorage,
  selectProjectTypeOption
}) {
  const { t } = useTranslation();
  const {  assignedToYouProjectsCount,
    assignedToYouFetchMore, checkTheProjectsLength, handleExpandChange, assignedToYouSortedProjects,
    sortedPinedProjects, filterStatus,
    expanded, allProjectsCount, fetchMore, projectCardDisplay, isBannerDetail } =
    useProjectGridView({
      allProjectsRefetch,
      assignedToYouProjectsRefetch,
      searchValue,
      allAssignedToYouProjectsData,
      getSortingOptionFromLocalStorage,
      selectProjectTypeOption
    });
   const allSectionRef = useRef(null); 
   const scrollableDivElement = "scrollableDiv";
  const styles = {
    loadingStyles: css({
      padding: "10%",
    }),
    containerStyle: css({
      padding: "10px 20px 0px 20px !important",
      height: `calc(100vh - ${displayFilters || isBannerDetail?.is_active ? "170px" : "120px"}) `,
      overflowY: allProjectsLoading ? "hidden" : "scroll",
    }),
    searchTextStyles: css({
      margin: "0px 0px 15px 2px"
    }),
    rulerStyles: css({
      margin: "0px 0px 0px 0px",
      backgroundColor: theme.colors.atmo4,
      height: "1px",
      border: "none",
    }),
    centerLoader: css({
      height: "calc(100vh - 150px)",
    }),
    accodionStyle: css({
      marginTop: 6,
      marginBottom: 12,
      "& .HvAccordion-label.focus-visible": {
        boxShadow: "unset",
      },
      "& .HvAccordion-label": {
        flexDirection: "row-reverse",
        justifyContent: "space-between",
        paddingLeft: 2,
      },
      "& .HvAccordion-label:hover": {
        borderRadius: 2,
        background: 'none',
      },
      "& .HvAccordion-label:not(:hover)": {
        borderRadius: 2,
        background: 'none',
      }
    }),
  };
  const pageStyles = styles;
  const breakPointsArray = [
    { minWidth: 1090, cols: 4, spacing: "md" },
    { minWidth: 980, cols: 3, spacing: "md" },
    { minWidth: 755, cols: 2, spacing: "sm" },
    { minWidth: 600, cols: 1, spacing: "sm" },
  ];
  const getProjectCards = (count = null) => {
    if (!allProjectsLoading) {
      let projects = allProjectsData?.search_projects;
      if (count) {
        projects = projects?.slice(0, count)
      }
      return (
        <HvSimpleGrid breakpoints={breakPointsArray} spacing="sm">
          {projects?.map((e, index) => {
            return projectCardDisplay(e, index, "allproject", expanded.expandedAll, e?.member_project_role[0]?.project_role);
          })}
        </HvSimpleGrid>)
    }
  }

  const getAssingedToYouProjectCards = (count = null) => {
    if (!assignedToYouProjectsLoading) {
      let projects = assignedToYouSortedProjects;
      if (count) {
        projects = projects?.slice(0, count)
      }
      return (
        <HvSimpleGrid breakpoints={breakPointsArray} spacing="sm">
          {projects?.map((project, index) => {
            return projectCardDisplay(project, index, "assignedtoyou", expanded.expandedAssigned, project.project_role);
          })}
        </HvSimpleGrid>)
    }
  }

  const getAssignedToYouAccordion = (assignedToYouSortedProjects) => {
    return (
      <HvAccordion
        id={"assignedProjects"}
        label={<HvTypography id="assigneToYou-Projects">
          {t("Projects.AssignedToYou")}{assignedToYouSortedProjects?.length > 0 && `${" "}(${assignedToYouSortedProjects?.length})`}
        </HvTypography>}
        headingLevel={3}
        className={pageStyles.accodionStyle}
        expanded={expanded.expandedAssigned}
        onChange={() => handleExpandChange(IS_EXPANDED_ASSIGNED)}
      >
       {
        applyInfiniteScrollForAssignedToYou()
       }
      </HvAccordion>
    );
  };

  const getPinnedAccordion = (sortedPinedProjects) => {
    return (
      <HvAccordion
        id={"pinnedProjects"}
        label={<HvTypography id="pinned-icon">
          {t("Projects.Pinned")}{sortedPinedProjects?.length > 0 && `${" "}(${sortedPinedProjects?.length})`}
        </HvTypography>}
        headingLevel={3}
        className={pageStyles.accodionStyle}
        expanded={expanded.expandedPinned}
        onChange={() => handleExpandChange(IS_EXPANDED_PINNED)}
      >
        <HvSimpleGrid breakpoints={breakPointsArray} spacing="sm">
          {sortedPinedProjects?.map((project, index) => {
            return projectCardDisplay(project, index, "pinned", expanded.expandedPinned, project?.member_project_role ? project?.member_project_role[0]?.project_role : project.project_role);
          })}
        </HvSimpleGrid>
      </HvAccordion>
    );
  };

  const getAllAccordion = () => {
    return (
      <div ref={allSectionRef}>
        <HvAccordion
          id={"allProjects"}
          label={<HvTypography id="allProject-count">
            {t("Global.All")}{allProjectsData?.search_projects.length > 0 && `${" "}(${allProjectsData?.search_projects.length})`}
          </HvTypography>}
          headingLevel={3}
          className={pageStyles.accodionStyle}
          expanded={filterStatus === ACTIVE ? expanded.expandedAll : expanded.expandedAllArchived}
          onChange={() => handleExpandChange(filterStatus === ACTIVE ? IS_EXPANDED_ALL : IS_EXPANDED_ALL_ARCHIVED)}
        >
          {applyInfiniteScroll()}
        </HvAccordion>
      </div>
    );
  };

  const getAllSearchAndFilterResult = () => {
    return (
      <>
      {applyInfiniteScroll()}
      </>
    );
  };

  const applyInfiniteScroll = () => {
    return (
      <InfiniteScroll
        dataLength={allProjectsCount}
        loader={
          !allProjectsLoading &&
          allProjectsCalled && (
            <HvLoading className={pageStyles.loadingStyles}></HvLoading>
          )
        }
        initialLoad={false}
        hasMore={
          (expanded.expandedAll || searchDisplay) && allProjectsData && allProjectsData.search_projects.length > allProjectsCount
        }
        next={fetchMore}
        scrollableTarget= {scrollableDivElement}
      >
        {
            getProjectCards(allProjectsCount)
        }
      </InfiniteScroll>
    )
  }


  const applyInfiniteScrollForAssignedToYou = () => {
    return (
      <InfiniteScroll
        dataLength={assignedToYouProjectsCount}
        loader={
          !assignedToYouProjectsLoading &&
          assignedToYouProjectsCalled && (
            <HvLoading className={pageStyles.loadingStyles}></HvLoading>
          )
        }
        initialLoad={false}
        hasMore={
          assignedToYouSortedProjects && assignedToYouSortedProjects?.length > assignedToYouProjectsCount
        }
        next={assignedToYouFetchMore}
        scrollableTarget= {scrollableDivElement}
        scrollThreshold={(expanded.expandedAll && expanded.expandedAssigned) ? allSectionRef.current?.offsetHeight + "px" : "0px"}
      >
        {
          getAssingedToYouProjectCards(assignedToYouProjectsCount)
        }
      </InfiniteScroll>
    )
  }

  return (
    <HvContainer className={pageStyles.containerStyle} id={scrollableDivElement}>
      {!searchDisplay && checkTheProjectsLength(sortedPinedProjects?.length) && filterStatus === ACTIVE && (
        <>{allPinnedProjectsLoading ? <HvLoading className={pageStyles.centerLoader}></HvLoading> :
          <>
            {getPinnedAccordion(sortedPinedProjects)}
            {<hr className={pageStyles.rulerStyles} />}
          </>
        } </>
      )}
      {!searchDisplay && checkTheProjectsLength(assignedToYouSortedProjects?.length) && filterStatus === ACTIVE && (
        <> {assignedToYouProjectsLoading ? <HvLoading className={pageStyles.centerLoader}></HvLoading> :
          <>
            {getAssignedToYouAccordion(assignedToYouSortedProjects)}
            {<hr className={pageStyles.rulerStyles} />}</>}
        </>
      )}
      { allProjectsLoading ? <HvLoading className={pageStyles.centerLoader}></HvLoading> :
        !searchDisplay && checkTheProjectsLength(allProjectsData?.search_projects?.length) &&
        (getAllAccordion())
      }
      {!searchDisplay && checkTheProjectsLength(allProjectsData?.search_projects?.length) &&<hr className={pageStyles.rulerStyles} />}
      {searchDisplay ? (
        allProjectsLoading ? (
          <HvLoading className={pageStyles.centerLoader}></HvLoading>
        ) : allProjectsData?.search_projects.length === 0 ? (
            <>
              <HvTypography  id={"projects-result-count"} className={pageStyles.searchTextStyles}>
                {t("Projects.Results")}{`${" "}(${allProjectsData?.search_projects.length})`}
              </HvTypography>
              <HvEmptyState id={"no-results-message"}
                title={t("Global.NoResultMessage")}
                icon={<Info />}
              />
            </>
        ) : (
          <>
            <HvTypography id={"results"} className={pageStyles.searchTextStyles}>
              {t("Projects.Results")}{allProjectsData?.search_projects.length > 0 && `${" "}(${allProjectsData?.search_projects.length})`}
            </HvTypography>
            {getAllSearchAndFilterResult()}
          </>  
        )
      ) : (
        ""
      )}
    </HvContainer>
  );
}
Projects.propTypes = {
  allPinnedProjectsLoading:PropTypes.bool,
  allAssignedToYouProjectsData: PropTypes.shape({
    get_assigned_to_you_projects:PropTypes.array
  }),
  assignedToYouProjectsCalled: PropTypes.bool,
  assignedToYouProjectsLoading: PropTypes.bool,
  allProjectsData: PropTypes.shape({
    search_projects:PropTypes.array
  }),
  allProjectsRefetch: PropTypes.func,
  displayFilters:  PropTypes.bool,
  assignedToYouProjectsRefetch: PropTypes.func,
  getSortingOptionFromLocalStorage: PropTypes.func,
  selectProjectTypeOption: PropTypes.func
};

export default React.memo(Projects);
