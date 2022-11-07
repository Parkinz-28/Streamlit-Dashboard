import { useState } from "react";
import {
  GET_ALL_PROJECTS,
  GET_PINNED_PROJECTS,
} from "../../../../core/services/dataService/projects/queries";
import { useLazyQuery, useQuery } from "@apollo/client";
import { useEffect } from "react";
import { DISPLAY_PROJECTS_MAX } from "../../../../core/config";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjects = () => {
  // const [getAllProjects] = useLazyQuery(GET_ALL_PROJECTS);
  const [projectsList, setProjectsList] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [count, setCount] = useState(DISPLAY_PROJECTS_MAX);

  /**
   * Get pinned projects from database
   */
  const {
    data: pinnedProjectsData,
    loading: pinnedProjectsLoading,
    error: pinnedProjectsError,
  } = useQuery(GET_PINNED_PROJECTS, {
    variables: {
      userid: "4b1bb068-f4ad-4fc4-8a36-086a928ae466",
    },
  });

  /**
   * Get all projects from database
   */
  const {
    data: allProjectsData,
    loading: allProjectsLoading,
    error: allProjectsError,
  } = useQuery(GET_ALL_PROJECTS, {
    variables: {
      objects: {
        filter_status: null,
        filter_fromdate: null,
        filter_todate: null,
        filter_tags: null,
        filter_user_ids: null,
      },
      filter_limit: DISPLAY_PROJECTS_MAX,
      filter_offset: null,
    },
  });

  // useEffect(() => {
  //   let initialProjectsList = getAllProjects({
  //     variables: {
  //       objects: {
  //         filter_status: null,
  //         filter_fromdate: null,
  //         filter_todate: null,
  //         filter_tags: null,
  //         filter_user_ids: null,
  //       },
  //       filter_limit: DISPLAY_PROJECTS_MAX,
  //       filter_offset: null,
  //     },
  //   });
  //   initialProjectsList.then((res) => {
  //     if (res && res.data && res.data.search_projects) {
  //       let dta = res.data.search_projects;
  //       if (dta && dta.length > 0) {
  //         setProjectsList([...dta]);
  //       } else {
  //         setHasMore(false);
  //       }
  //     }
  //   });
  // }, []);

  /**
   * Get selected projects from database
   */
  // const fetchMoreData = () => {
  //   if (hasMore) {
  //     setCount(count + DISPLAY_PROJECTS_MAX);
  //     const lazyProjectsList = getAllProjects({
  //       variables: {
  //         objects: {
  //           filter_status: null,
  //           filter_fromdate: null,t5hjm
  //           filter_todate: null,
  //           filter_tags: null,
  //           filter_user_ids: null,
  //         },
  //         filter_limit: DISPLAY_PROJECTS_MAX,
  //         filter_offset: count,
  //       },
  //     });

  //     lazyProjectsList.then((res) => {
  //       if (
  //         res &&
  //         res.data &&
  //         res.data.search_projects &&
  //         res.data.search_projects.length > 0
  //       ) {
  //         let dta = res.data.search_projects;

  //         setProjectsList([...projectsList, ...dta]);
  //       } else {
  //         setHasMore(false);
  //       }
  //     });
  //   }
  // };
  return {
    projectsList,
    // fetchMoreData,
    hasMore,
    pinnedProjectsData,
    allProjectsData,
  };
};

export default useProjects;
