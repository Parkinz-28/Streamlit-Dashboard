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
  const [count, setCount] = useState(DISPLAY_PROJECTS_MAX)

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
  const {
    data: allProjectsData,
    loading: allProjectsLoading,
    error: allProjectsError  } = useQuery(GET_ALL_PROJECTS,{
      variables: {
        objects: {
          filter_status: null,
          filter_fromdate: null,
          filter_todate: null,
          filter_tags: null,
          filter_user_ids: null,
        },
        filter_limit: null,
        filter_offset: null,
        user_id: instance.getActiveAccount()?.idTokenClaims?.oid
      },
    });

    const fetchMore = ()=> {
      setCount(prev => prev + DISPLAY_PROJECTS_MAX)
    }

  return {
    allProjectsData,
    pinnedProjectsData,
    count,
    fetchMore
  };
};

export default useProjects
