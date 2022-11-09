import { HvContainer, HvLoading, HvSimpleGrid, HvTypography, HvTypography, HvContainer } from '@hitachivantara/uikit-react-core'
import useProjectGridView from './useProjects'
import ProjectCard from './projectCard/ProjectCard'
import InfiniteScroll from 'react-infinite-scroll-component';
import { makeStyles } from '@mui/styles';
import { useTranslation } from 'react-i18next'

function Projects() {

    const { t } = useTranslation();
    const { projectsList, fetchMoreData, hasMore, pinnedProjectsData} = useProjectGridView();
    const useStyles = makeStyles((theme) => ({
        loadingStyles: {
            padding: "10%"
        },
        containerStyle : {
            padding:"0% 1%"
        },
        textStyles:{
            marginBottom:"20px"
        },
        rulerStyles:{
            margin:"20px 0px"
        },
        textStyles:{
            marginBottom:"20px"
        },
        rulerStyles:{
            margin:"20px 0px"
        },
        containerStyle : {
            padding:"0% 1%"
        },
    }))
    const pageStyles = useStyles();
    
    return (
        <HvContainer className={pageStyles.containerStyle}>
            {pinnedProjectsData && pinnedProjectsData.pinned_project.length === 0 ? "" : 
            <>
                <HvTypography className={pageStyles.textStyles}>{t("Pinned")}</HvTypography>
                <HvSimpleGrid breakpoints={[{minWidth: 1090, cols: 4, spacing: "md"}, {minWidth: 980, cols: 3, spacing: "md"}, {minWidth: 755, cols: 2, spacing: "sm"}, {minWidth: 600, cols: 1, spacing: "sm"}]} spacing="sm">
                    {pinnedProjectsData && pinnedProjectsData.pinned_project.map((e) => { return <ProjectCard data={e.project} /> })}
                </HvSimpleGrid >
                <hr className={pageStyles.rulerStyles}/>
                <HvTypography className={pageStyles.textStyles}>{t("All")}</HvTypography>
            </>}
            <InfiniteScroll
                dataLength={projectsList.length }
                loader={<HvLoading className={pageStyles.loadingStyles} />}
                next={fetchMoreData}
                hasMore={hasMore}
            >
                {projectsList ? <HvSimpleGrid breakpoints={[{minWidth: 1090, cols: 4, spacing: "md"}, {minWidth: 980, cols: 3, spacing: "md"}, {minWidth: 755, cols: 2, spacing: "sm"}, {minWidth: 600, cols: 1, spacing: "sm"}]} spacing="sm">
                    {projectsList.map((e) => { return <ProjectCard data={e} pinnedProjectsData={pinnedProjectsData} /> })}
                </HvSimpleGrid > : ""}
            </InfiniteScroll>
        </HvContainer>
    )
}

export default Projects