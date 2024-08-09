import { useState, useEffect } from "react";
import { useSelector } from 'react-redux';
import { useQuery } from "@apollo/client";
import {
 GET_ALL_STUDIES_IN_PROJECT
} from "@core/services/dataService/projects/queries";
import { DISPLAY_PROJECTS_MAX } from "@core/config";
import ProjectCard from './projectCard/ProjectCard';
import { IS_EXPANDED } from "@core/constants";

const useProjects = ({ isPinnedClicked, setIsPinnedClicked, allProjectsRefetch, getAssignedToYouProjects, getPinnedProjects }) => {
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
  const isBannerDetail = useSelector((appSlice) => appSlice.appPrivileges.isBannerDetail?.banner[0]);
  const filterStatus = useSelector((state) => state?.projectDetailsSaveInfo?.filterStatus)
  const assignedToYouProjectsData = useSelector((state) => state?.projectDetailsSaveInfo?.assignedToYouProjectsData)
  const pinnedProjectsData = useSelector((state) => state?.projectDetailsSaveInfo?.pinnedProjectsData)
  
  useEffect(() => {
    setCount(DISPLAY_PROJECTS_MAX);
  },[filterStatus])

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

  const projectCardDisplay = (projectCardData, index) => {
    return <ProjectCard getAssignedToYouProjects={getAssignedToYouProjects} data={projectCardData} pinnedProjectsData={pinnedProjectsData} isPinnedClicked={isPinnedClicked} setIsPinnedClicked={setIsPinnedClicked} allProjectsRefetch={allProjectsRefetch} studiesData={studiesData} key= {index} />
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

  const checkTheProjectsLength = (projectsLength) => {
    return(projectsLength !== undefined && projectsLength > 0)
  }
  
  return {
    checkTheProjectsLength,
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
    projectCardDisplay,
    isBannerDetail
  };
};

export default useProjects
