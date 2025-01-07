import { useState, useEffect, useMemo } from "react";
import { useSelector } from 'react-redux';
import { useQuery } from "@apollo/client";
import {
 GET_ALL_STUDIES_IN_PROJECT
} from "@core/services/dataService/projects/queries";
import { DISPLAY_PROJECTS_MAX } from "@core/config";
import ProjectCard from './projectCard/ProjectCard';
import { IS_EXPANDED, PROJECTS } from "@core/constants";

const useProjects = ({ allProjectsRefetch, assignedToYouProjectsRefetch, searchValue, allAssignedToYouProjectsData, getSortingOptionFromLocalStorage, selectProjectTypeOption }) => {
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
  const pinnedProjects = useSelector((state) => state?.projectDetailsSaveInfo?.pinnedProjects);
  const pinnedProjectsList = useMemo(() => Object.values(pinnedProjects), [pinnedProjects])

  useEffect(() => {
    setAllProjectsCount(DISPLAY_PROJECTS_MAX);
    setAssignedToYouProjectsCount(DISPLAY_PROJECTS_MAX);
  },[filterStatus, searchValue]);


  const sortProjectsByDate = (projects) => {
    if (projects) {
      let sortedInfo = projects.sort(
        (a, b) => new Date(b?.updated_at) - new Date(a?.updated_at)
      );
      return sortedInfo;
    }
  }

  const sortProjectsByName = (projects) => {
    if (projects) {
      let sortedInfo = projects.sort(
          (a, b) => a?.project_name.toLowerCase().localeCompare(b?.project_name.toLowerCase())
        );
      return sortedInfo;
    }
  }


  let sortedPinedProjects = (getSortingOptionFromLocalStorage() === "Recent") ? sortProjectsByDate(pinnedProjectsList) : sortProjectsByName(pinnedProjectsList)
  let assignedToYouSortedProjects = allAssignedToYouProjectsData?.get_assigned_to_you_projects;
  const fetchMore = () => {
    setAllProjectsCount(prev => prev + DISPLAY_PROJECTS_MAX)
  }

  const assignedToYouFetchMore = () => {
    setAssignedToYouProjectsCount(prev => prev + DISPLAY_PROJECTS_MAX)
  }

  const { data: studiesData } = useQuery(GET_ALL_STUDIES_IN_PROJECT);

  const projectCardDisplay = (projectCardData, index, display_section, projectRole = "") => {
    return <ProjectCard assignedToYouProjectsRefetch={assignedToYouProjectsRefetch} data={projectCardData} allProjectsRefetch={allProjectsRefetch} studiesData={studiesData} key= {index} projectRole={projectRole} display_section = {display_section} index ={index} onProjectArchiveOrUnarchive={onProjectArchiveOrUnarchive}/>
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

  /**
   * Refetching assignedProject list and allProjects list on project Archive or Unarchive
   */
  const onProjectArchiveOrUnarchive = () => {
    if (selectProjectTypeOption === PROJECTS) {
      assignedToYouProjectsRefetch()
      allProjectsRefetch()
    } else {
      allProjectsRefetch();
    }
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
    allProjectsCount,
    fetchMore,
    projectCardDisplay,
    isBannerDetail
  };
};

export default useProjects
