import { useState, useEffect } from "react";
import {
  GET_PINNED_PROJECTS, GET_ALL_PROJECT_STAGES, GET_ALL_STUDIES_IN_PROJECT
} from "../../../../core/services/dataService/projects/queries";
import { useQuery } from "@apollo/client";
import { DISPLAY_PROJECTS_MAX } from "../../../../core/config";
import { useMsal } from "@azure/msal-react";
import ProjectCard from './projectCard/ProjectCard'

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjects = ({ isPinnedClicked, setIsPinnedClicked, allProjectsRefetch }) => {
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

  const fetchMore = () => {
    setCount(prev => prev + DISPLAY_PROJECTS_MAX)
  }

  const { data: studiesData } = useQuery(GET_ALL_STUDIES_IN_PROJECT);

  const projectCardDisplay = (data) => {
    return <ProjectCard projectStatusInfo={projectStatusInfo} data={data} pinnedProjectsData={pinnedProjectsData} isPinnedClicked={isPinnedClicked} setIsPinnedClicked={setIsPinnedClicked} allProjectsRefetch={allProjectsRefetch} studiesData={studiesData} />
  }

  return {
    pinnedProjectsData,
    count,
    fetchMore,
    projectCardDisplay
  };
};

export default useProjects
