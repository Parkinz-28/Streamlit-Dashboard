import { HvLoading, HvSimpleGrid } from '@hitachivantara/uikit-react-core'
import useProjectGridView from './useProjects'
import ProjectCard from './projectCard/ProjectCard'
import InfiniteScroll from 'react-infinite-scroll-component';
import { makeStyles } from '@mui/styles';

function Projects() {

    const { loading, error, data, fetchMoreData, hasMore } = useProjectGridView();
    console.log('test', data, error, loading);

    const useStyles = makeStyles((theme) => ({
        loadingStyles: {
            padding: "10%"
        }
    }))

    const pageStyles = useStyles();

    return (
        <InfiniteScroll
            dataLength={4}
            loader={<HvLoading className={pageStyles.loadingStyles} />}
            next={fetchMoreData}
            hasMore={hasMore}
        >
            {data ? <HvSimpleGrid cols={4} spacing="sm">
                {console.log(data.search_projects.length)}
                {data.search_projects.map((e) => { return <ProjectCard data={e} /> })}
            </HvSimpleGrid > : ""}
        </InfiniteScroll>
    )
}

export default Projects