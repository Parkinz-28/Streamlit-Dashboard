import React from "react";
import {
  HvContainer,
  HvEmptyState,
  HvLoading,
  HvSimpleGrid,
  HvTypography,
  HvAccordion
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { Info } from "@hitachivantara/uikit-react-icons";
import PropTypes from "prop-types";
import useProjectGridView from "./useProjects";
import InfiniteScroll from "react-infinite-scroll-component";
import { ACTIVE, IS_EXPANDED_PINNED, IS_EXPANDED_ALL, IS_EXPANDED_ASSIGNED, IS_EXPANDED_ALL_ARCHIVED } from "@core/constants";

function Projects({
  initialDisplay,
  searchDisplay,
  searchValue,
  displayFilters,
  isPinnedClicked,
  setIsPinnedClicked,
  allProjectsData,
  allProjectsLoading,
  displayClearAll,
  allProjectsCalled,
  allProjectsRefetch,
  getAssignedToYouProjects
}) {
  const { t } = useTranslation();
  const { checkTheProjectsLength, handleExpandChange, assignedToYouSortedProjects,
    sortedPinedProjects, filterStatus,
    expanded, count, fetchMore, projectCardDisplay, isBannerDetail } =
    useProjectGridView({
      isPinnedClicked,
      setIsPinnedClicked,
      allProjectsRefetch,
      getAssignedToYouProjects
    });
    console.log(displayFilters,allProjectsCalled,allProjectsLoading,'displayFilters')
  const useStyles = makeStyles((theme) => ({
    loadingStyles: {
      padding: "10%",
    },
    containerStyle: {
      padding: "10px 20px 0px 20px",
      height: `calc(100vh - ${displayFilters || isBannerDetail?.is_active ? "170px" : "120px"}) `,
      overflowY: allProjectsLoading ? "hidden" : "scroll",
    },
    searchTextStyles: {
      margin: "0px 0px 15px 2px"
    },
    rulerStyles: {
      margin: "0px 0px 0px 0px",
      backgroundColor: theme.hv.palette.atmosphere.atmo4,
      height: "1px",
      border: "none",
    },
    centerLoader: {
      height: "calc(100vh - 150px)",
    },
    accodionStyle: {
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
    },
  }));
  const pageStyles = useStyles();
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
            return projectCardDisplay(e, index);
          })}
        </HvSimpleGrid>)
    }
  }

  const getAssignedToYouAccordion = (assignedToYouSortedProjects) => {
    return (
      <HvAccordion
        label={<HvTypography>
          {t("AssignedToYou")}{assignedToYouSortedProjects?.length > 0 && `${" "}(${assignedToYouSortedProjects?.length})`}
        </HvTypography>}
        headingLevel={3}
        className={pageStyles.accodionStyle}
        expanded={expanded.expandedAssigned}
        onChange={() => handleExpandChange(IS_EXPANDED_ASSIGNED)}
      >
        <HvSimpleGrid breakpoints={breakPointsArray} spacing="sm">
          {assignedToYouSortedProjects?.map((e, index) => {
            if (e.project) {
              return projectCardDisplay(e.project, index);
            }
            return null; // Skip rendering if project is null
          })}
        </HvSimpleGrid>
      </HvAccordion>
    );
  };

  const getPinnedAccordion = (sortedPinedProjects) => {
    return (
      <HvAccordion
        label={<HvTypography>
          {t("Pinned")}{sortedPinedProjects?.length > 0 && `${" "}(${sortedPinedProjects?.length})`}
        </HvTypography>}
        headingLevel={3}
        className={pageStyles.accodionStyle}
        expanded={expanded.expandedPinned}
        onChange={() => handleExpandChange(IS_EXPANDED_PINNED)}
      >
        <HvSimpleGrid breakpoints={breakPointsArray} spacing="sm">
          {sortedPinedProjects?.map((e, index) => {
            if (e.project) {
              return projectCardDisplay(e.project, index);
            }
            return null; // Skip rendering if project is null
          })}
        </HvSimpleGrid>
      </HvAccordion>
    );
  };

  const getAllAccordion = () => {
    return (
      <HvAccordion
        label={<HvTypography>
          {t("All")}{allProjectsData?.search_projects.length > 0 && `${" "}(${allProjectsData?.search_projects.length})`}
        </HvTypography>}
        headingLevel={3}
        className={pageStyles.accodionStyle}
        expanded={filterStatus === ACTIVE ? expanded.expandedAll : expanded.expandedAllArchived}
        onChange={() => handleExpandChange(filterStatus === ACTIVE ? IS_EXPANDED_ALL : IS_EXPANDED_ALL_ARCHIVED)}
      >
        <InfiniteScroll
          dataLength={count}
          loader={
            !allProjectsLoading &&
            allProjectsCalled && (
              <HvLoading className={pageStyles.loadingStyles}></HvLoading>
            )
          }
          initialLoad={false}
          hasMore={
            allProjectsData && allProjectsData.search_projects.length > count
          }
          next={fetchMore}
          scrollableTarget="scrollableDiv"
        >
          {initialDisplay ? (
            allProjectsLoading ? (
              <HvLoading className={pageStyles.centerLoader}></HvLoading>
            ) : allProjectsData?.search_projects?.length === 0 ? (
              displayClearAll ? (
                <HvEmptyState
                  title={`${t("YourSearch")} ${t("NotMatch")} `}
                  icon={<Info />}
                />
              ) : (
                ""
              )
            ) : (
              getProjectCards(count)
            )
          ) : (
            ""
          )}
        </InfiniteScroll>
      </HvAccordion>
    );
  };
  
  return (
    <HvContainer className={pageStyles.containerStyle} id="scrollableDiv">
      {!searchDisplay && checkTheProjectsLength(sortedPinedProjects?.length) && filterStatus === ACTIVE && (
        <>
          {getPinnedAccordion(sortedPinedProjects)}
          {<hr className={pageStyles.rulerStyles} />}
        </>
      )}
      {!searchDisplay && checkTheProjectsLength(assignedToYouSortedProjects?.length) && filterStatus === ACTIVE && (
        <>
          {getAssignedToYouAccordion(assignedToYouSortedProjects)}
          {<hr className={pageStyles.rulerStyles} />}
        </>
      )}
      {!searchDisplay && initialDisplay && checkTheProjectsLength(allProjectsData?.search_projects?.length) &&(
        getAllAccordion()
      )}
      {!searchDisplay && checkTheProjectsLength(allProjectsData?.search_projects?.length) &&<hr className={pageStyles.rulerStyles} />}
      {searchDisplay ? (
        allProjectsLoading ? (
          <HvLoading className={pageStyles.centerLoader}></HvLoading>
        ) : allProjectsData?.search_projects.length === 0 ? (
            <>
              <HvTypography className={pageStyles.searchTextStyles}>
                {t("Results")}{`${" "}(${allProjectsData?.search_projects.length})`}
              </HvTypography>
              <HvEmptyState
                title={`${t("YourSearch")} - "${searchValue}" - ${t("NotMatch")} `}
                icon={<Info />}
              />
            </>
        ) : (
          <>
            <HvTypography className={pageStyles.searchTextStyles}>
              {t("Results")}{allProjectsData?.search_projects.length > 0 && `${" "}(${allProjectsData?.search_projects.length})`}
            </HvTypography>
            {getProjectCards()}
          </>  
        )
      ) : (
        ""
      )}
    </HvContainer>
  );
}
Projects.propTypes = {
  allProjectsData: PropTypes.shape({
    search_projects:PropTypes.array
  }),
  allProjectsRefetch: PropTypes.func,
  displayFilters:  PropTypes.bool,
  getAssignedToYouProjects: PropTypes.func
};

Projects.defaultProps = {};

export default React.memo(Projects);
