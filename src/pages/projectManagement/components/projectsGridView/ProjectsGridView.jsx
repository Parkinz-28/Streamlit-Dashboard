import { HvContainer, HvLoading, HvSimpleGrid } from '@hitachivantara/uikit-react-core'
import { projectData } from './dataValidation'
import { useRef } from "react";
import clsx from "clsx"
import UseGridView from './useGridView'
import useLazyLoad from "./useLazyLoading";
import useProjectView from './useProjectView';

const NUM_PER_PAGE = 24;
const TOTAL_PAGES = 5;

function ProjectsGridView() {
    // const { data, loading, error } = useQuery(GET_ALL_PROJECTS);
    // console.log(loading, data)
    const { loading, error, data } = useProjectView();
    console.log('test', data);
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
            {/* <HvSimpleGrid cols={4} spacing="sm">
                {data.map((e) => (<UseGridView data={e} />))}
            </HvSimpleGrid > */}
            <HvContainer  className={clsx("trigger", { visible: loading })}>
                <HvLoading />
            </HvContainer>
        </>
    )
}

export default ProjectsGridView