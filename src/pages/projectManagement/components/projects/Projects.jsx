import React from "react";
import {
  HvContainer,
  HvEmptyState,
  HvLoading,
  HvSimpleGrid,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { Info } from "@hitachivantara/uikit-react-icons";

import useProjectGridView from "./useProjects";
import InfiniteScroll from "react-infinite-scroll-component";
import { ACTIVE, ARCHIVED } from "@core/constants";

function Projects({
  initialDisplay,
  searchDisplay,
  searchValue,
  display,
  isPinnedClicked,
  setIsPinnedClicked,
  allProjectsData,
  allProjectsLoading,
  displayClearAll,
  allProjectsCalled,
  allProjectsRefetch,
  filterStatusDetails,
}) {
  const { t } = useTranslation();
  const { pinnedProjectsData, count, fetchMore, projectCardDisplay, isBannerDetail } =
    useProjectGridView({
      isPinnedClicked,
      setIsPinnedClicked,
      allProjectsRefetch,
    });
  const useStyles = makeStyles((theme) => ({
    loadingStyles: {
      padding: "10%",
    },
    containerStyle: {
      padding: "0px 20px 0px 20px",
      height: `calc(100vh - ${display || isBannerDetail?.is_active ? "170px" : "120px"}) `,
      overflowY: allProjectsLoading ? "hidden" : "scroll",
    },
    textStyles: {
      marginBottom: "20px",
    },
    rulerStyles: {
      margin: "20px 0px",
      backgroundColor: theme.hv.palette.atmosphere.atmo4,
      height: "1px",
      border: "none",
    },
    centerLoader: {
      height: "calc(100vh - 150px)",
    },
  }));
  const pageStyles = useStyles();

  let sortedProjects =
    pinnedProjectsData &&
    [...pinnedProjectsData.pinned_project].sort(
      (a, b) => new Date(b?.project?.updated_at) - new Date(a?.project?.updated_at)
    );
  const breakPointsArray = [
    { minWidth: 1090, cols: 4, spacing: "md" },
    { minWidth: 980, cols: 3, spacing: "md" },
    { minWidth: 755, cols: 2, spacing: "sm" },
    { minWidth: 600, cols: 1, spacing: "sm" },
  ];
  let sortedpinned=[];
  sortedProjects?.forEach((e) => {
   if (e.project) 
   {
     sortedpinned.push(e);
   }
 })

  return (
    <HvContainer className={pageStyles.containerStyle} id="scrollableDiv">
      {sortedProjects && sortedpinned.length !== 0 ? (
        <>
          <HvTypography className={pageStyles.textStyles}>
            {t("Pinned")}
          </HvTypography>
          <HvSimpleGrid breakpoints={breakPointsArray} spacing="sm">
            {sortedProjects.map((e, index) => {
              if (e.project) {
                return projectCardDisplay(e.project, index);
              }
              return null; // Skip rendering if project is null
            })}
          </HvSimpleGrid>
          <hr className={pageStyles.rulerStyles} />
          <HvTypography className={pageStyles.textStyles}>
            {t("All")}
          </HvTypography>
        </>
      ) : (
        ""
      )}
      {initialDisplay && (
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
              ? true
              : false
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
              <HvSimpleGrid breakpoints={breakPointsArray} spacing="sm">
                {filterStatusDetails === `{${ARCHIVED}}` ||
                filterStatusDetails === `{${ACTIVE},${ARCHIVED}}`
                  ? allProjectsData?.search_projects
                      .slice(0, count)
                      .map((e, index) => {
                        return projectCardDisplay(e, index);
                      })
                  : allProjectsData?.search_projects
                      ?.filter((val) => val.status !== ARCHIVED)
                      .slice(0, count)
                      .map((e, index) => {
                        return projectCardDisplay(e, index);
                      })}
              </HvSimpleGrid>
            )
          ) : (
            ""
          )}
        </InfiniteScroll>
      )}
      {searchDisplay ? (
        allProjectsLoading ? (
          <HvLoading className={pageStyles.centerLoader}></HvLoading>
        ) : allProjectsData?.search_projects.length === 0 ? (
          <HvEmptyState
            title={`${t("YourSearch")} - "${searchValue}" - ${t("NotMatch")} `}
            icon={<Info />}
          />
        ) : (
          <HvSimpleGrid breakpoints={breakPointsArray} spacing="sm">
            {allProjectsData?.search_projects.map((e) => {
              return projectCardDisplay(e);
            })}
          </HvSimpleGrid>
        )
      ) : (
        ""
      )}
    </HvContainer>
  );
}

export default React.memo(Projects);
