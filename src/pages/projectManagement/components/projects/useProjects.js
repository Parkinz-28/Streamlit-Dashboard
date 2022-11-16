import { useState } from "react";
import {
  GET_ALL_PROJECTS,
  GET_PINNED_PROJECTS,
} from "../../../../core/services/dataService/projects/queries";
import { useLazyQuery, useQuery } from "@apollo/client";
import { useEffect } from "react";
import { DISPLAY_PROJECTS_MAX } from "../../../../core/config";
import { useMsal } from "@azure/msal-react";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjects = () => {
  const { instance } = useMsal();
  const [getAllProjects] = useLazyQuery(GET_ALL_PROJECTS);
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
      userid: instance.getActiveAccount()?.idTokenClaims?.oid,
    },
  });

  /**
   * Get all projects from database
   */
  useEffect(() => {
    let initialProjectsList = getAllProjects({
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
        user_id: instance.getActiveAccount()?.idTokenClaims?.oid
      },
    });
    initialProjectsList.then((res) => {
      if (res && res.data && res.data.search_projects) {
        let dta = res.data.search_projects;
        if (dta && dta.length > 0) {
          setProjectsList([...dta]);
        } else {
          setHasMore(false);
        }
      }
    });
  }, []);

  /**
   * Get selected projects from database
   */
  const fetchMoreData = () => {
    if (hasMore) {
      setCount(count + DISPLAY_PROJECTS_MAX);
      const lazyProjectsList = getAllProjects({
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
            filter_tags: null,
            filter_user_ids: null,
          },
          filter_limit: DISPLAY_PROJECTS_MAX,
          filter_offset: count,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid
        },
      });

      lazyProjectsList.then((res) => {
        if (
          res &&
          res.data &&
          res.data.search_projects &&
          res.data.search_projects.length > 0
        ) {
          let dta = res.data.search_projects;

          setProjectsList([...projectsList, ...dta]);
        } else {
          setHasMore(false);
        }
      });
    }
  };
  return {
    projectsList,
    fetchMoreData,
    hasMore,
    pinnedProjectsData,
  };
};

export default useProjects;
