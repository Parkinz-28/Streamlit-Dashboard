import { HvContainer, HvLoading, HvSimpleGrid, HvTypography } from '@hitachivantara/uikit-react-core'
import useProjectGridView from './useProjects'
import ProjectCard from './projectCard/ProjectCard'
import InfiniteScroll from 'react-infinite-scroll-component';
import { makeStyles } from '@mui/styles';
import { useTranslation } from 'react-i18next'

function Projects() {

    const { t } = useTranslation();
    const { projectsList, fetchMoreData, hasMore } = useProjectGridView();
    const useStyles = makeStyles((theme) => ({
        loadingStyles: {
            padding: "10%"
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
            <>
                <HvTypography className={pageStyles.textStyles}>{t("Pinned")}</HvTypography>
                <hr className={pageStyles.rulerStyles}/>
                <HvTypography className={pageStyles.textStyles}>{t("All")}</HvTypography>
            </>
            <InfiniteScroll
                dataLength={projectsList.length }
                loader={<HvLoading className={pageStyles.loadingStyles} />}
                next={fetchMoreData}
                hasMore={hasMore}
            >
                {projectsList ? <HvSimpleGrid breakpoints={[{minWidth: 1090, cols: 4, spacing: "md"}, {minWidth: 980, cols: 3, spacing: "md"}, {minWidth: 755, cols: 2, spacing: "sm"}, {minWidth: 600, cols: 1, spacing: "sm"}]} spacing="sm">
                    {projectsList.map((e) => { return <ProjectCard data={e} /> })}
                </HvSimpleGrid > : ""}
            </InfiniteScroll>
        </HvContainer>
    )
}

export default Projects