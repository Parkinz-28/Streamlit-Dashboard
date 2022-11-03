import { useState } from "react";
import { GET_ALL_PROJECTS } from "../../../../core/services/dataService/projects/queries";
import { GET_PINNED_PROJECTS } from "../../../../core/services/dataService/projects/mutations";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useEffect } from "react";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjects = () => {
  const [getAllProjects] = useLazyQuery(GET_ALL_PROJECTS);
  const [projectsList, setProjectsList] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const increment = 24;
  const [count, setCount] = useState(increment);

  /**
   * Get all projects from database
   */

  const [pinnedProjects, { data, loading, error }] = useMutation(
    GET_PINNED_PROJECTS,
    {
      object: [
        {
          project_id: 1,
        },
      ],
    }
  );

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
        filter_limit: increment,
        filter_offset: null,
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
      setCount(count + increment);
      const lazyProjectsList = getAllProjects({
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
            filter_tags: null,
            filter_user_ids: null,
          },
          filter_limit: increment,
          filter_offset: count,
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
  return { projectsList, fetchMoreData, hasMore, data, loading, error };
};

export default useProjects;
