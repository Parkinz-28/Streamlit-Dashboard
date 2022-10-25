import { HvLoading, HvSimpleGrid } from '@hitachivantara/uikit-react-core'
import useProjectGridView from './useProjects'
import ProjectCard from './projectCard/ProjectCard'
import InfiniteScroll from 'react-infinite-scroll-component';
import { makeStyles } from '@mui/styles';
import { useEffect } from 'react';

function Projects() {

    const { loading, error, data, fetchMoreData, hasMore, loadingAppend, errorAppend, dataAppend } = useProjectGridView();
    console.log('test', data, error, loading);

    const useStyles = makeStyles((theme) => ({
        loadingStyles: {
            padding: "10%"
        }
    }))

    const pageStyles = useStyles();

    useEffect(() => {
        console.log(dataAppend)
        debugger;
        if (dataAppend && dataAppend.search_projects && dataAppend.search_projects.length > 0)
            data.search_projects.concat(dataAppend.search_projects)
    }, [])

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