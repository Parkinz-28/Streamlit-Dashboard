import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { projectListDisplayType } from "@core/enums";
import ROUTECONSTANT from "@core/routeConstants";
import { useNavigate, useLocation } from 'react-router-dom';
import { ARCHIVED_PROJECTS, ROLE_PRIVILEGES, SORTING_PREFERENCE, EMPTY_VALUE, ACTIVE, ARCHIVED } from "@core/constants";
import { GET_PINNED_PROJECTS, GET_ASSIGNED_TO_YOU_PROJECTS, GET_ALL_PROJECTS } from "@core/services/dataService/projects/queries";
import { useLazyQuery } from "@apollo/client";
import { useMsal } from "@azure/msal-react";
import { useDispatch, useSelector } from "react-redux";
import { visibilityLableArray, dateFormating } from "@core/utilities/dateFormatUtilities";
import { RemoveDOMElement } from "@core/utilities/regex";
import { setProjectIconClick } from "@pages/workflowManagement/workspaceManagementSlice";
import { setPinnedProjectsData,setFilterStatus } from "@pages/projectManagement/projectManagementSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";


const useProjectManagement = () => {
  const dispatch = useDispatch();
  const { instance } = useMsal();
  const initialFilterState = {
    visibility: [],
    date: {},
  }
  const { displaySuccessSnackBar } = useSnackBarService();
  const filterStatus = useSelector((state) => state?.projectDetailsSaveInfo?.filterStatus)
  const isHomeButtonClicked = useSelector((state) => state?.workSpaceSaveInfo?.projectIconClick)
  const [projectDisplayType, setProjectDisplayType] = useState(projectListDisplayType?.Grid);
  const [listOfProjects, setListOfProjects] = useState([]);
  const [searchValue, setSearchValue] = useState("")
  const [openCreateProjectDialog, setOpenCreateProjectDialog] = useState(false);
  const [displayFilters, setDisplayFilters] = useState(false)
  const { t } = useTranslation();
  const [searchDisplay, setSearchDisplay] = useState(false);
  const [projectRoles, setProjectRoles] = useState("");
  const [applicationRoles, setApplicationRoles] = useState("")
  const roles = useSelector((appSlice) => appSlice?.appPrivileges);
  const [applyFilterData, setApplyFilterData] = useState(initialFilterState)
  const verifyingPrivileges = applicationRoles !== EMPTY_VALUE ? applicationRoles[0]?.privileges?.includes(ROLE_PRIVILEGES.EDIT_PROJECT) : null
  const [isPinnedClicked, setIsPinnedClicked] = useState(false);
  let filterStatusDetails = (filterStatus === ACTIVE || filterStatus === "")  ? `{${ACTIVE}}` : `{${ARCHIVED}}`;
  const filterStartDateDetails = (Object.keys(applyFilterData.date).length === 0 || applyFilterData.date.startDate === null) ? null : dateFormating(applyFilterData.date.startDate)
  const filterEndDateDetails = (Object.keys(applyFilterData.date).length === 0 || applyFilterData.date.endDate === null) ? null : dateFormating(applyFilterData.date.endDate)
  const visibilityData = applyFilterData?.visibility?.length > 0 ? visibilityLableArray(applyFilterData?.visibility) : null;
  const displayClearAll =  (filterStartDateDetails !== null || filterEndDateDetails !== null ||  applyFilterData?.visibility?.length > 0);
  const [displayNewProjectButton, setDisplayNewProjectButton] = useState(true);
  const getSortingOptionFromLocalStorage = () => {
    return localStorage.getItem(SORTING_PREFERENCE) || t("Recent");
  };
  const [getAllProjects, { data: allProjectsData, loading: allProjectsLoading, refetch: allProjectsRefetch, called: allProjectsCalled }] = useLazyQuery(GET_ALL_PROJECTS,
    { fetchPolicy: "no-cache" }
  );

  const [getAssignedToYouProjectsData, { data: allAssignedToYouProjectsData, loading: assignedToYouProjectsLoading, refetch: assignedToYouProjectsRefetch, called: assignedToYouProjectsCalled }] = useLazyQuery(GET_ASSIGNED_TO_YOU_PROJECTS,
    { fetchPolicy: "no-cache" }
  );
  const [getPinnedProjectsData, { loading: allPinnedProjectsLoading}] = useLazyQuery(GET_PINNED_PROJECTS,
    { fetchPolicy: "no-cache" }
  );
  
  useEffect(() => {
    if (filterStatus === ACTIVE) {
      getPinnedProjects({ orderBy: getSortingOptionFromLocalStorage() });
      getAssignedToYouProjects({ orderBy: getSortingOptionFromLocalStorage() });
    }
  },[filterStatus])

  const getPinnedProjects = ({ orderBy }) => {
    getPinnedProjectsData(
      {
        variables: {
          status: filterStatus,
          userid: instance.getActiveAccount()?.idTokenClaims?.oid,
          orderby: orderBy || null,
        },
      },
      {
        fetchPolicy: 'network-only',
      }).then((res) => {
        if (res) {
          dispatch(setPinnedProjectsData(res?.data));
        }
      });
  }

  const Navigate = useNavigate();
  const location = useLocation();
  let param = location.pathname.split('/');
  const selectedParam = param[1] === ROUTECONSTANT.PROJECT ? t("Projects") : ARCHIVED_PROJECTS;
  const [selectProjectTypeOption, setProjectTypeSelectOption] = useState(selectedParam);
  useEffect(() => {
    if (isHomeButtonClicked) {
      resetFilters();
      dispatch(setProjectIconClick(false));
      setProjectTypeSelectOption(selectedParam);
    }
  }, [isHomeButtonClicked])

  useEffect(() => {
    if (roles?.application.length > 0) {
      setApplicationRoles(roles?.application)
    }
    if (roles?.projects.length > 0) {
      setProjectRoles(roles?.projects)
    }
  },[roles])

  useEffect(() => {
    const hasValue = Object.keys(applyFilterData.date).length > 0 || applyFilterData?.visibility?.length > 0 || searchValue?.length > 0;
    getProjects({ shortname: searchValue, projectname: searchValue, itemLabel: getSortingOptionFromLocalStorage() });
    setSearchDisplay(hasValue );
  }, [applyFilterData]);

  useEffect(() => {
    if (filterStatus === ACTIVE) {
      getPinnedProjects({ orderBy: getSortingOptionFromLocalStorage() })
      assignedToYouProjectsRefetch();
    }
    allProjectsRefetch();
  }, [isPinnedClicked])

  useEffect(() => {
    const status =   selectProjectTypeOption === t("Projects") ?  ACTIVE : ARCHIVED
    filterStatusDetails = `{${status}}`;
    dispatch(setFilterStatus(status));
    resetFilters();
    getProjects({ shortname: "", projectname: "", itemLabel: getSortingOptionFromLocalStorage() });
  }, [selectProjectTypeOption]);

  const resetFilters = () => {
    setDisplayFilters(false);
    setApplyFilterData(initialFilterState);
    setSearchValue("");
    setSearchDisplay(false);
  };
  
  const getAssignedToYouProjects = ({ orderBy }) => {
    getAssignedToYouProjectsData(
      {
        variables: {
          status: filterStatus,
          userid: instance.getActiveAccount()?.idTokenClaims?.oid,
          orderby: orderBy || null,
        },
      },
      {
        fetchPolicy: 'network-only',
      });
  }
  const getProjects = (options = {}) => {
    const {
      shortname = searchValue,
      projectname = searchValue,
      itemLabel
    } = options;
    getAllProjects(
      {
        variables: {
          objects: {
            filter_status: filterStatusDetails == null ? `{${ACTIVE}}` : filterStatusDetails,
            filter_visibility: visibilityData ? `{${visibilityData}}` : null,
            filter_fromdate: filterStartDateDetails,
            filter_todate: filterEndDateDetails,
            orderby: itemLabel == "" ? null : itemLabel,
            shortname: `${shortname}`,
            projectname: `${projectname}`
          },
          filter_limit: null,
          filter_offset: null,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid
        },
      },
      {
        fetchPolicy: 'network-only',
      }
    )
  }


  const onProjectDisplayTypeChange = (displayType) => {
    setProjectDisplayType(displayType);
  };

  /**
   * show study dialog and set snackbar
   */
  const handleCreateProjectDialog = (open, successEditProject = false) => {
    setOpenCreateProjectDialog(open);
    if (successEditProject) {
      displaySuccessSnackBar(t("CreateProjectSuccesMessage"))
    }
  };

  const searchProjects = (event, val) => {
    const value = val?.trim().replace(RemoveDOMElement, "")
    if (value?.length > 0) {
      updateFilterStatusDetails();
      getProjects({ shortname: value, projectname: value, itemLabel: getSortingOptionFromLocalStorage() });
      setSearchDisplay(true);
    }
  };

  const changeDetector = (e, value) => {
    const targetValue = e.target.value || "";
    setSearchValue(targetValue);
    if (value === '' || value === null) {
      updateFilterStatusDetails();
      getProjects({ shortname: "", projectname: "", itemLabel: getSortingOptionFromLocalStorage() });
      const hasValue = Object.keys(applyFilterData.date).length > 0 || applyFilterData?.visibility?.length > 0;
      setSearchDisplay(hasValue);
    }
  }

  useEffect(() => {
    if (!displayFilters) {
      getProjects({ shortname: searchValue, projectname: searchValue, itemLabel: getSortingOptionFromLocalStorage() });
      setSearchDisplay(false);
    } else if (Object.keys(applyFilterData.date).length > 0 || applyFilterData?.visibility?.length > 0) {
      setSearchDisplay(true);
    }
  }, [displayFilters])

  const openFilterComponent = () => {
    setDisplayFilters(!displayFilters)
  }

  const handleProjectTypeChange = (item) => {
    if (selectProjectTypeOption !== item?.label) {
      setSortingOptionInLocalStorage(t("Recent"));
      setProjectTypeSelectOption(item?.label);
      if (item?.label === t("Projects")) {
        setDisplayNewProjectButton(true)
        Navigate(`/${ROUTECONSTANT.PROJECT}`)
      } else if (item?.label === ARCHIVED_PROJECTS) {
        setDisplayNewProjectButton(false)
        Navigate(`/${ROUTECONSTANT.ARCHIVEDPROJECTS}`)
      }
    }
  }

  useEffect(() => {
    const currentPage = param[1];
    if (currentPage === ROUTECONSTANT.ARCHIVEDPROJECTS) {
      setDisplayNewProjectButton(false);
    } else if (currentPage === ROUTECONSTANT.PROJECT) {
      setDisplayNewProjectButton(true);
    }
  }, [param, selectProjectTypeOption]);

  const handleChange = (item) => {
    if (item?.label) {
      setSortingOptionInLocalStorage(item?.label);
    }
    updateFilterStatusDetails();
    getPinnedProjects({ orderBy: item.label });
    getAssignedToYouProjects({ orderBy: item.label });
    getProjects({ shortname: searchValue, projectname: searchValue, itemLabel: item.label })
  }

  const setSortingOptionInLocalStorage = (option) => {
    localStorage.setItem(SORTING_PREFERENCE, option);
  };

  const updateFilterStatusDetails = () => {
    if (selectProjectTypeOption === t("Projects")) {
      filterStatusDetails = `{${ACTIVE}}`;
    } else if (selectProjectTypeOption === ARCHIVED_PROJECTS) {
      filterStatusDetails = `{${ARCHIVED}}`;
    }
  };

  return {
    allPinnedProjectsLoading,
    allAssignedToYouProjectsData,
    assignedToYouProjectsCalled,
    assignedToYouProjectsLoading,
    assignedToYouProjectsRefetch,
    getSortingOptionFromLocalStorage,
    handleProjectTypeChange,
    selectProjectTypeOption,
    projectDisplayType,
    listOfProjects,
    setListOfProjects,
    openCreateProjectDialog,
    onProjectDisplayTypeChange,
    handleCreateProjectDialog,
    openFilterComponent,
    displayFilters,
    allProjectsData,
    searchProjects,
    searchDisplay,
    changeDetector,
    applyFilterData,
    setApplyFilterData,
    searchValue,
    projectRoles,
    applicationRoles,
    allProjectsLoading,
    displayClearAll,
    isPinnedClicked,
    setIsPinnedClicked,
    verifyingPrivileges,
    allProjectsCalled,
    allProjectsRefetch,
    handleChange,
    filterStatusDetails,
    roles,
    displayNewProjectButton
  };
};

export default useProjectManagement;
