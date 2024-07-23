import { useState, useEffect } from "react";
import { useQuery } from "@apollo/client";
import { useMsal } from "@azure/msal-react";
import { useSelector } from 'react-redux';
import {
  GET_PINNED_PROJECTS, GET_ALL_STUDIES_IN_PROJECT, GET_ASSIGNED_TO_YOU_PROJECTS
} from "@core/services/dataService/projects/queries";
import { DISPLAY_PROJECTS_MAX } from "@core/config";
import ProjectCard from './projectCard/ProjectCard'
import { ACTIVE, IS_EXPANDED } from "@core/constants";

const useProjects = ({ isPinnedClicked, setIsPinnedClicked, allProjectsRefetch }) => {
  const { instance } = useMsal();
  const initialExpanded = {
    'expandedPinned': true,
    'expandedAll': true,
    'expandedAssigned': true,
    'expandedAllArchived': true
  };
  const getIsExpandedOptionsFromLocalStorage = () => {
    return localStorage.getItem(IS_EXPANDED) || JSON.stringify(initialExpanded);
  };
  const [expanded, setExpanded] = useState(JSON.parse(getIsExpandedOptionsFromLocalStorage()));
  const [count, setCount] = useState(DISPLAY_PROJECTS_MAX);
  const filterStatus = useSelector((state) => state?.projectDetailsSaveInfo?.filterStatus)
  
  useEffect(() => {
    if (filterStatus === ACTIVE) {
      pinnedProjectRefetch();
      assignedToYouProjectsRefetch();
    }
    setCount(DISPLAY_PROJECTS_MAX);
  },[filterStatus])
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

    /**
   * Get Assigned to You projects from database
   */
    const {
      data: assignedToYouProjectsData,
      refetch: assignedToYouProjectsRefetch
    } = useQuery(GET_ASSIGNED_TO_YOU_PROJECTS, {
      variables: {
        userid: instance.getActiveAccount()?.idTokenClaims?.oid,
        status: filterStatus
      },
    });
    
  const sortProjects = (projects_info) => {
    let sortedInfo = projects_info &&
    [...projects_info].sort(
      (a, b) => new Date(b?.project?.updated_at) - new Date(a?.project?.updated_at)
    );
    return sortedInfo;
  }
  let sortedPinedProjects = sortProjects(pinnedProjectsData?.pinned_project);
  let assignedToYouSortedProjects = sortProjects(assignedToYouProjectsData?.member_project_role);

  const fetchMore = () => {
    setCount(prev => prev + DISPLAY_PROJECTS_MAX)
  }

  const { data: studiesData } = useQuery(GET_ALL_STUDIES_IN_PROJECT);

  const projectCardDisplay = (data, index) => {
    return <ProjectCard data={data} pinnedProjectsData={pinnedProjectsData} isPinnedClicked={isPinnedClicked} setIsPinnedClicked={setIsPinnedClicked} allProjectsRefetch={allProjectsRefetch} studiesData={studiesData} key= {index} />
  }

  const handleExpandChange = (expandedItem) => {
    let expanded = JSON.parse(getIsExpandedOptionsFromLocalStorage());
    let options = { ...expanded, [expandedItem]: !expanded[expandedItem] };
    setExpanded(options);
    setIsExpandedOptionsInLocalStorage(options)
  }

  const setIsExpandedOptionsInLocalStorage = (option) => {
    localStorage.setItem(IS_EXPANDED,  JSON.stringify(option));
  };
  return {
    handleExpandChange,
    assignedToYouSortedProjects,
    sortedPinedProjects,
    filterStatus,
    assignedToYouProjectsData,
    expanded,
    getIsExpandedOptionsFromLocalStorage,
    pinnedProjectsData,
    count,
    fetchMore,
    projectCardDisplay
  };
};

export default useProjects
