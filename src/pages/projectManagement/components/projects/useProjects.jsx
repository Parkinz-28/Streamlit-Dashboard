import { useState, useEffect } from "react";
import { useQuery } from "@apollo/client";
import { useMsal } from "@azure/msal-react";
import { useSelector } from 'react-redux';
import {
  GET_PINNED_PROJECTS, GET_ALL_STUDIES_IN_PROJECT
} from "@core/services/dataService/projects/queries";
import { DISPLAY_PROJECTS_MAX } from "@core/config";
import ProjectCard from './projectCard/ProjectCard'

const useProjects = ({ isPinnedClicked, setIsPinnedClicked, allProjectsRefetch }) => {
  const { instance } = useMsal();
  const [count, setCount] = useState(DISPLAY_PROJECTS_MAX);
  const filterStatus = useSelector((state) => state?.projectDetailsSaveInfo?.filterStatus)

  useEffect(() => pinnedProjectRefetch())
  useEffect(() => {
    setCount(DISPLAY_PROJECTS_MAX);
  }, [filterStatus]);
  /**
   * Get pinned projects from database
   */
  const {
    data: pinnedProjectsData,
    refetch: pinnedProjectRefetch
  } = useQuery(GET_PINNED_PROJECTS, {
    variables: {
      userid: instance.getActiveAccount()?.idTokenClaims?.oid,
      status: filterStatus
    },
  });

  const fetchMore = () => {
    setCount(prev => prev + DISPLAY_PROJECTS_MAX)
  }

  const { data: studiesData } = useQuery(GET_ALL_STUDIES_IN_PROJECT);

  const projectCardDisplay = (data, index) => {
    return <ProjectCard data={data} pinnedProjectsData={pinnedProjectsData} isPinnedClicked={isPinnedClicked} setIsPinnedClicked={setIsPinnedClicked} allProjectsRefetch={allProjectsRefetch} studiesData={studiesData} key= {index} />
  }

  return {
    pinnedProjectsData,
    count,
    fetchMore,
    projectCardDisplay
  };
};

export default useProjects
