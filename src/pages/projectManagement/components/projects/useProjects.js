import { useState, useEffect } from "react";
import {
  GET_PINNED_PROJECTS, GET_ALL_PROJECT_STAGES
} from "../../../../core/services/dataService/projects/queries";
import { useLazyQuery, useQuery } from "@apollo/client";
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
  const { data } = useQuery(GET_ALL_PROJECT_STAGES);
  const projectStatusInfo = data?.project_stage;

  useEffect(() => pinnedProjectRefetch())
  /**
   * Get pinned projects from database
   */
  const {
    data: pinnedProjectsData,
    loading: pinnedProjectsLoading,
    error: pinnedProjectsError,
    refetch: pinnedProjectRefetch
  } = useQuery(GET_PINNED_PROJECTS, {
    variables: {
      userid: instance.getActiveAccount()?.idTokenClaims?.oid,
    },
  });

    const fetchMore = ()=> {
      setCount(prev => prev + DISPLAY_PROJECTS_MAX)
    }

  return {
    pinnedProjectsData,
    count,
    fetchMore,
    projectStatusInfo
  };
};

export default useProjects
