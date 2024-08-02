import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { projectListDisplayType } from "@core/enums";
import ROUTECONSTANT from "@core/routeConstants";
import { useNavigate, useLocation } from 'react-router-dom';
import { ARCHIVED_PROJECTS, PROJECT_USERS, ROLE_PRIVILEGES, PROJECT_STATE_VERIFICATION, SORTING_PREFERENCE, EMPTY_VALUE, ACTIVE, ARCHIVED } from "@core/constants";
import { GET_ASSIGNED_TO_YOU_PROJECTS, GET_ALL_PROJECTS } from "@core/services/dataService/projects/queries";
import { GET_ALL_STATE, GET_ALL_USERS, GET_TAG_LIST } from "@core/services/dataService/tags/queries";
import { useQuery, useLazyQuery } from "@apollo/client";
import { useMsal } from "@azure/msal-react";
import { useDispatch, useSelector } from "react-redux";
import { dateFormating } from "@core/utilities/dateFormatUtilities";
import { RemoveDOMElement, RemoveMetaChar } from "@core/utilities/regex";
import { setProjectIconClick } from "@pages/workflowManagement/workspaceManagementSlice";
import { setAssignedToYouProjectsData, setFilterStatus } from "@pages/projectManagement/projectManagementSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";


const useProjectManagement = (props) => {
  const dispatch = useDispatch();
  const { instance } = useMsal();
  const initialFilterState = {
    users: [],
    states: [],
    date: {},
    ProjectTags: {},
    StudyTags: {}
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
  const [initialDisplay, setIntialDisplay] = useState(true);
  const [searchDisplay, setSearchDisplay] = useState(false);
  const [projectRoles, setProjectRoles] = useState("");
  const [applicationRoles, setApplicationRoles] = useState("")
  const roles = useSelector((appSlice) => appSlice?.appPrivileges);
  const [applyFilterData, setApplyFilterData] = useState(initialFilterState)
  const [selectedTagName, setSelectedTagName] = useState("");
  const verifyingPrivileges = applicationRoles !== EMPTY_VALUE ? applicationRoles[0]?.privileges?.includes(ROLE_PRIVILEGES.EDIT_PROJECT) : null
  const [isPinnedClicked, setIsPinnedClicked] = useState(false);
  const statusDetails = applyFilterData?.states?.filter((val) => (val.selected === true));
  let filterStatusDetails = verifyingPrivileges || verifyingPrivileges == null ? (applyFilterData.states.length === 0 || statusDetails.length === 0) ? null : `{${statusDetails?.map((e) => (e.project_status)).join(",")}}` : (applyFilterData.states.length === 0 || statusDetails.length === 0) ? PROJECT_STATE_VERIFICATION : `{${statusDetails?.map((e) => (e.project_status)).join(",")}}`
  const filterStartDateDetails = (Object.keys(applyFilterData.date).length === 0 || applyFilterData.date.startDate === null) ? null : dateFormating(applyFilterData.date.startDate)
  const filterEndDateDetails = (Object.keys(applyFilterData.date).length === 0 || applyFilterData.date.endDate === null) ? null : dateFormating(applyFilterData.date.endDate)
  let tagValues = Object.entries(applyFilterData.ProjectTags).map(entry => { return { [entry[0]]: entry[1] } })
  const projectTags = tagValues?.map((e) => Object.values(e)[0].filter((e) => e.selected === true).length > 0 ? `"${Object.keys(e)}": [${Object.values(e)[0].filter((e) => e.selected === true).map((e) => `"${e.label}"`)}]` : "");
  const projectDetails = (applyFilterData.ProjectTags === null) ? null : JSON.parse(`{${projectTags.join(",")}}`);
  const projectTagDetails = Object.keys(projectDetails).length > 0 ? projectDetails : null;
  const displayClearAll = ((verifyingPrivileges ? filterStatusDetails !== null : filterStatusDetails !== PROJECT_STATE_VERIFICATION) || filterStartDateDetails !== null || filterEndDateDetails !== null || projectTagDetails !== null) ? true : false;
  const getSortingOptionFromLocalStorage = () => {
    return localStorage.getItem(SORTING_PREFERENCE) || t("Recent");
  };
  const [getAllProjects, { data: allProjectsData, loading: allProjectsLoading, refetch: allProjectsRefetch, called: allProjectsCalled }] = useLazyQuery(GET_ALL_PROJECTS,
    { fetchPolicy: "no-cache" }
  );

  const [getAssignedToYouProjectsData] = useLazyQuery(GET_ASSIGNED_TO_YOU_PROJECTS,
    { fetchPolicy: "no-cache" }
  );

  const Navigate = useNavigate();
  const location = useLocation();
  let param = location.pathname.split('/');
  const selectedParam = param[1] === ROUTECONSTANT.PROJECT ? t("Projects") : ARCHIVED_PROJECTS;
  const [selectProjectTypeOption, setProjectTypeSelectOption] = useState(selectedParam);
  useEffect(() => {
    if (isHomeButtonClicked) {
      setSearchValue("");
      setIntialDisplay(true);
      setSearchDisplay(false);
      setDisplayFilters(false);
      setApplyFilterData(initialFilterState);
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
    getProjects({ shortname: searchValue, projectname: searchValue, itemLabel: getSortingOptionFromLocalStorage() });
  }, [applyFilterData])

  useEffect(() => {
    if (filterStatus === ACTIVE) {
      getAssignedToYouProjects();
    }
  }, [filterStatus, isPinnedClicked])

  useEffect(() => {
    if(selectProjectTypeOption === t("Projects")){
      filterStatusDetails = `{${ACTIVE}}`;
      dispatch(setFilterStatus(ACTIVE));
    }else if(selectProjectTypeOption === ARCHIVED_PROJECTS){
      dispatch(setFilterStatus(ARCHIVED))
      filterStatusDetails = `{${ARCHIVED}}`;
    }
    getProjects({ shortname: "", projectname: "", itemLabel: getSortingOptionFromLocalStorage() });
  }, [selectProjectTypeOption]);

  useEffect(() => {
    allProjectsRefetch();
  }, [isPinnedClicked, openCreateProjectDialog])

  const { data: usersData } = useQuery(GET_ALL_USERS, {
    variables:
    {
      objects:
      {
        role_type: PROJECT_USERS
      }
    }
  })
  const { data: initialStateData } = useQuery(GET_ALL_STATE);
  const { data: projectsTagData} = useQuery(GET_TAG_LIST);

  const stateData = initialStateData?.project_status;

  const getAssignedToYouProjects = () => {
    getAssignedToYouProjectsData(
      {
        variables: {
          status: filterStatus,
          userid: instance.getActiveAccount()?.idTokenClaims?.oid,
        },
      },
      {
        fetchPolicy: 'network-only',
      }).then((res) => {
        if (res) {
          dispatch(setAssignedToYouProjectsData(res?.data));
        }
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
    const value = val.replace(RemoveDOMElement, "").replace(RemoveMetaChar, '')
    if (value.length > 0) {
      updateFilterStatusDetails();
      getProjects({ shortname: searchValue, projectname: searchValue, itemLabel: getSortingOptionFromLocalStorage() });
      setIntialDisplay(false);
      setSearchDisplay(true);
      setIsPinnedClicked(!isPinnedClicked)
    }
  };

  const changeDetector = (e, value) => {
    setSearchValue(value)
    if (value === '' || value === null) {
      updateFilterStatusDetails();
      getProjects({ shortname: "", projectname: "", itemLabel: getSortingOptionFromLocalStorage() });
      setIntialDisplay(true);
      setSearchDisplay(false);
    }
  }

  const openFilterComponent = () => {
    setDisplayFilters(!displayFilters)
  }

  const handleProjectTypeChange = (item) => {
    if (selectProjectTypeOption !== item?.label) {
      setSortingOptionInLocalStorage(t("Recent"));
      setProjectTypeSelectOption(item?.label);
      if (item?.label === t("Projects")) {
        Navigate(`/${ROUTECONSTANT.PROJECT}`)
      } else if (item?.label === ARCHIVED_PROJECTS) {
        Navigate(`/${ROUTECONSTANT.ARCHIVEDPROJECTS}`)
      }
    }
  }

  const handleChange = (item) => {
    if (item?.label) {
      setSortingOptionInLocalStorage(item?.label);
    }
    updateFilterStatusDetails();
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
    getAssignedToYouProjects,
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
    initialDisplay,
    searchDisplay,
    changeDetector,
    applyFilterData,
    setApplyFilterData,
    selectedTagName,
    setSelectedTagName,
    searchValue,
    projectRoles,
    applicationRoles,
    usersData,
    stateData,
    projectsTagData,
    allProjectsLoading,
    displayClearAll,
    isPinnedClicked,
    setIsPinnedClicked,
    verifyingPrivileges,
    allProjectsCalled,
    allProjectsRefetch,
    handleChange,
    filterStatusDetails,
    roles
  };
};

export default useProjectManagement;
