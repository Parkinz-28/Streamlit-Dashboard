import React from 'react';
import { HvContainer, HvEmptyState, HvLoading, HvSimpleGrid, HvTypography } from '@hitachivantara/uikit-react-core'
import useProjectGridView from './useProjects'
import ProjectCard from './projectCard/ProjectCard'
import InfiniteScroll from 'react-infinite-scroll-component';
import { makeStyles } from '@mui/styles';
import { useTranslation } from 'react-i18next'
import { Info } from "@hitachivantara/uikit-react-icons";

function Projects({ initialDisplay, searchDisplay, dataSearchProjects, loadingSearchProjects, searchValue, display, isPinnedClicked, setIsPinnedClicked, allProjectsData, allProjectsLoading, displayClearAll, allProjectsCalled, allProjectsRefetch }) {

    const { t } = useTranslation();
    const { pinnedProjectsData, count, fetchMore, projectStatusInfo } = useProjectGridView();
    const useStyles = makeStyles((theme) => ({
        loadingStyles: {
            padding: "10%"
        },
        containerStyle: {
            padding: '0px 20px 0px 20px',
            height: `calc(100vh - ${display ? '170px' : '120px'}) `,
            overflowY: "scroll"
        },
        textStyles: {
            marginBottom: "20px"
        },
        rulerStyles: {
            margin: "20px 0px",
            backgroundColor: theme.hv.palette.atmosphere.atmo4,
            height: "1px",
            border: "none"
        },
        centerLoader: {
            height: "calc(100vh - 150px)"
        }
    }))
    const pageStyles = useStyles();

    let sortedProjects = pinnedProjectsData && [...pinnedProjectsData.pinned_project].sort((a, b) => new Date(b.project.updated_at) - new Date(a.project.updated_at));

    return (
        <HvContainer className={pageStyles.containerStyle} id="scrollableDiv">
            {sortedProjects && sortedProjects.length !== 0 ?
                <>
                    <HvTypography className={pageStyles.textStyles}>{t("Pinned")}</HvTypography>
                    <HvSimpleGrid breakpoints={[{ minWidth: 1090, cols: 4, spacing: "md" }, { minWidth: 980, cols: 3, spacing: "md" }, { minWidth: 755, cols: 2, spacing: "sm" }, { minWidth: 600, cols: 1, spacing: "sm" }]} spacing="sm">
                        {sortedProjects.map((e) => { return <ProjectCard projectStatusInfo={projectStatusInfo} data={e.project} isPinnedClicked={isPinnedClicked} setIsPinnedClicked={setIsPinnedClicked} allProjectsRefetch={allProjectsRefetch} /> })}
                    </HvSimpleGrid >
                    <hr className={pageStyles.rulerStyles} />
                    <HvTypography className={pageStyles.textStyles}>{t("All")}</HvTypography>
                </> : ""}
            {initialDisplay && <InfiniteScroll
                dataLength={count}
                loader={(!allProjectsLoading && allProjectsCalled) && <HvLoading className={pageStyles.loadingStyles}></HvLoading>}
                initialLoad={false}
                hasMore={allProjectsData && allProjectsData.search_projects.length > count ? true : false}
                next={fetchMore}
                scrollableTarget="scrollableDiv"
            >
                {initialDisplay ? allProjectsLoading ? <HvLoading className={pageStyles.centerLoader}></HvLoading> : allProjectsData?.search_projects?.length === 0 ? (displayClearAll ? <HvEmptyState title={`${t("YourSearch")} ${t("NotMatch")} `} icon={<Info />} /> : "") :
                    <HvSimpleGrid breakpoints={[{ minWidth: 1090, cols: 4, spacing: "md" }, { minWidth: 980, cols: 3, spacing: "md" }, { minWidth: 755, cols: 2, spacing: "sm" }, { minWidth: 600, cols: 1, spacing: "sm" }]} spacing="sm">
                        {allProjectsData?.search_projects.slice(0, count).map((e) => { return <ProjectCard projectStatusInfo={projectStatusInfo} data={e} pinnedProjectsData={pinnedProjectsData} isPinnedClicked={isPinnedClicked} setIsPinnedClicked={setIsPinnedClicked} allProjectsRefetch={allProjectsRefetch} /> })}
                    </HvSimpleGrid > : ""}
            </InfiniteScroll>}
            {searchDisplay ? loadingSearchProjects ? <HvLoading className={pageStyles.centerLoader}></HvLoading> : dataSearchProjects?.project.length == 0 ? <HvEmptyState title={`${t("YourSearch")} - "${searchValue}" - ${t("NotMatch")} `} icon={<Info />} /> :
                <HvSimpleGrid breakpoints={[{ minWidth: 1090, cols: 4, spacing: "md" }, { minWidth: 980, cols: 3, spacing: "md" }, { minWidth: 755, cols: 2, spacing: "sm" }, { minWidth: 600, cols: 1, spacing: "sm" }]} spacing="sm">
                    {dataSearchProjects?.project.map((e) => { return <ProjectCard projectStatusInfo={projectStatusInfo} data={e} pinnedProjectsData={pinnedProjectsData} isPinnedClicked={isPinnedClicked} setIsPinnedClicked={setIsPinnedClicked} allProjectsRefetch={allProjectsRefetch} /> })}
                </HvSimpleGrid > : ""}
        </HvContainer>
    )
}

export default React.memo(Projects)

