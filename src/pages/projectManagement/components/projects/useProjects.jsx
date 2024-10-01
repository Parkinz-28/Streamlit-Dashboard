import { useState, useEffect } from "react";
import { useSelector } from 'react-redux';
import { useQuery } from "@apollo/client";
import {
 GET_ALL_STUDIES_IN_PROJECT
} from "@core/services/dataService/projects/queries";
import { DISPLAY_PROJECTS_MAX } from "@core/config";
import ProjectCard from './projectCard/ProjectCard';
import { IS_EXPANDED } from "@core/constants";

const useProjects = ({ isPinnedClicked, setIsPinnedClicked, allProjectsRefetch, assignedToYouProjectsRefetch, searchValue, allAssignedToYouProjectsData }) => {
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
  const [allProjectsCount, setAllProjectsCount] = useState(DISPLAY_PROJECTS_MAX);
  const [assignedToYouProjectsCount, setAssignedToYouProjectsCount] = useState(DISPLAY_PROJECTS_MAX);
  const isBannerDetail = useSelector((appSlice) => appSlice.appPrivileges.isBannerDetail);
  const filterStatus = useSelector((state) => state?.projectDetailsSaveInfo?.filterStatus)
  const pinnedProjectsData = useSelector((state) => state?.projectDetailsSaveInfo?.pinnedProjectsData)
  
  useEffect(() => {
    setAllProjectsCount(DISPLAY_PROJECTS_MAX);
    setAssignedToYouProjectsCount(DISPLAY_PROJECTS_MAX);
  },[filterStatus, searchValue]);


  const sortProjects = (projects_info) => {
    let sortedInfo = projects_info &&
    [...projects_info].sort(
      (a, b) => new Date(b?.project?.updated_at) - new Date(a?.project?.updated_at)
    );
    return sortedInfo;
  }
  let sortedPinedProjects = sortProjects(pinnedProjectsData?.get_pinned_projects);
  let assignedToYouSortedProjects = sortProjects(allAssignedToYouProjectsData?.get_assigned_to_you_projects);

  const fetchMore = () => {
    setAllProjectsCount(prev => prev + DISPLAY_PROJECTS_MAX)
  }

  const assignedToYouFetchMore = () => {
    setAssignedToYouProjectsCount(prev => prev + DISPLAY_PROJECTS_MAX)
  }

  const { data: studiesData } = useQuery(GET_ALL_STUDIES_IN_PROJECT);

  const projectCardDisplay = (projectCardData, index, projectRole = "") => {
    return <ProjectCard assignedToYouProjectsRefetch={assignedToYouProjectsRefetch} data={projectCardData} pinnedProjectsData={pinnedProjectsData} isPinnedClicked={isPinnedClicked} setIsPinnedClicked={setIsPinnedClicked} allProjectsRefetch={allProjectsRefetch} studiesData={studiesData} key= {index} projectRole={projectRole}/>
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
    assignedToYouProjectsCount,
    assignedToYouFetchMore,
    checkTheProjectsLength,
    handleExpandChange,
    assignedToYouSortedProjects,
    sortedPinedProjects,
    filterStatus,
    expanded,
    getIsExpandedOptionsFromLocalStorage,
    pinnedProjectsData,
    allProjectsCount,
    fetchMore,
    projectCardDisplay,
    isBannerDetail
  };
};

export default useProjects
