import { HvLoading, HvSimpleGrid } from '@hitachivantara/uikit-react-core'
import useProjectGridView from './useProjects'
import ProjectCard from './projectCard/ProjectCard'
import InfiniteScroll from 'react-infinite-scroll-component';
import { makeStyles } from '@mui/styles';

function Projects() {

    const { projectsList, fetchMoreData, hasMore } = useProjectGridView();
    const useStyles = makeStyles((theme) => ({
        loadingStyles: {
            padding: "10%"
        }
    }))

    const pageStyles = useStyles();

    return (
            <InfiniteScroll
                dataLength={projectsList.length }
                loader={<HvLoading className={pageStyles.loadingStyles} />}
                next={fetchMoreData}
                hasMore={hasMore}
            >
                {projectsList ? <HvSimpleGrid cols={4} spacing="sm">
                    {projectsList.map((e) => { return <ProjectCard data={e} /> })}
                </HvSimpleGrid > : ""}
            </InfiniteScroll>
    )
}

export default Projects