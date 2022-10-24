import { HvContainer, HvLoading, HvSimpleGrid } from '@hitachivantara/uikit-react-core'
// import { useRef } from "react";
import clsx from "clsx"
// import useLazyLoad from "./useLazyLoading";
import useProjectGridView from './useProjectGridView'
import GridView from '../../../../components/gridView/GridView';

// const NUM_PER_PAGE = 24;
// const TOTAL_PAGES = 5;

function ProjectsGridView() {

    const { loading, error, data } = useProjectGridView();
    console.log('test', data, error, loading);

    // const projectDetails = projectData;
    // const triggerRef = useRef(null);
    // const onGrabData = (currentPage) => {
    //     console.log(currentPage)
    //     return new Promise((resolve) => {
    //         setTimeout(() => {
    //             const data = projectDetails.slice(
    //                 ((currentPage - 1) % TOTAL_PAGES) * NUM_PER_PAGE,
    //                 NUM_PER_PAGE * (currentPage % TOTAL_PAGES));
    //             console.log(data);
    //             resolve(data);
    //         }, 3000);
    //     });
    // };
    // const { data, loading } = useLazyLoad({ triggerRef, onGrabData });

    return (
        <>
            {data ? <HvSimpleGrid cols={4} spacing="sm">
                {data.search_projects.map((e) => (<GridView data={e} />))}
            </HvSimpleGrid > : ""}
            <HvContainer className={clsx("trigger", { visible: loading })}>
                <HvLoading />
            </HvContainer>
        </>
    )
}

export default ProjectsGridView