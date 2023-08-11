import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { projectListDisplayType } from "../../core/enums";
import { SUCCESS, CLICK_AWAY, PROJECT_USERS, PRIVILEGES, PROJECT_STATE_VERIFICATION, PROJECT_ARCHIVED, SORTING_PREFERENCE } from "../../core/constants";
import { GET_ALL_PROJECTS, SEARCH_PROJECTS } from "../../core/services/dataService/projects/queries";
import { GET_ALL_STATE, GET_ALL_USERS, GET_TAG_LIST } from "../../core/services/dataService/tags/queries";
import { useQuery, useLazyQuery } from "@apollo/client";
import { useMsal } from "@azure/msal-react";
import { useDispatch, useSelector } from "react-redux";
import { projectStatus } from "../../core/enums";
import { dateFormating } from "../../core/utilities/dateFormatUtilities";
import { RemoveDOMElement, RemoveMetaChar } from "../../core/utilities/regex";
import { setProjectIconClick } from "pages/workflowManagement/useWorkspaceManagementSlice";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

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
  const isHomeButtonClicked = useSelector((state) => state.workSpaceSaveInfo.projectIconClick)
  const [projectDisplayType, setProjectDisplayType] = useState(projectListDisplayType.Grid);
  const [listOfProjects, setListOfProjects] = useState([]);
  const [searchValue, setSearchValue] = useState("")
  const [open, setOpen] = useState(false);
  const [display, setDisplay] = useState(false)
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("default");
  const [snackMessage, setSnackMessage] = useState("");
  const { t } = useTranslation();
  const [initialDisplay, setIntialDisplay] = useState(true);
  const [searchDisplay, setSearchDisplay] = useState(false);
  const [projectRoles, setProjectRoles] = useState("");
  const [applicationRoles, setApplicationRoles] = useState("")
  const roles = useSelector((appSlice) => appSlice.appPrivileges);
  const [applyFilterData, setApplyFilterData] = useState(initialFilterState)
  const [selectedTagName, setSelectedTagName] = useState("");
  const verifyingPrivileges = applicationRoles[0]?.privileges.includes(PRIVILEGES.APPLICATION.ASSIGN_APP_ROLES)
  const searchProjectsChecking = verifyingPrivileges ? Object.keys(projectStatus) : Object.keys(projectStatus).filter((e) => e !== PROJECT_ARCHIVED);
  const [isPinnedClicked, setIsPinnedClicked] = useState(false);
  const statusDetails = applyFilterData?.states?.filter((val) => (val.selected === true));
  const filterStatusDetails = verifyingPrivileges ? (applyFilterData.states.length === 0 || statusDetails.length === 0) ? null : `{${statusDetails.map((e) => (e.project_status)).join(",")}}` : (applyFilterData.states.length === 0 || statusDetails.length === 0) ? PROJECT_STATE_VERIFICATION : `{${statusDetails.map((e) => (e.project_status)).join(",")}}`
  const userDetails = applyFilterData?.users?.filter((val) => (val.selected === true));
  const filterUserDetails = (applyFilterData.users.length === 0 || userDetails.length === 0) ? null : `{${userDetails.map((e) => (e.user_id)).join(",")}}`;
  const filterStartDateDetails = (Object.keys(applyFilterData.date).length === 0 || applyFilterData.date.startDate === null) ? null : dateFormating(applyFilterData.date.startDate)
  const filterEndDateDetails = (Object.keys(applyFilterData.date).length === 0 || applyFilterData.date.endDate === null) ? null : dateFormating(applyFilterData.date.endDate)
  let tagValues = Object.entries(applyFilterData.ProjectTags).map(entry => { return { [entry[0]]: entry[1] } })
  const projectTags = tagValues.map((e) => Object.values(e)[0].filter((e) => e.selected === true).length > 0 ? `"${Object.keys(e)}": [${Object.values(e)[0].filter((e) => e.selected === true).map((e) => `"${e.label}"`)}]` : "");
  const projectDetails = (applyFilterData.ProjectTags === null) ? null : JSON.parse(`{${projectTags.join(",")}}`);
  const projectTagDetails = Object.keys(projectDetails).length > 0 ? projectDetails : null;
  const displayClearAll = ((verifyingPrivileges ? filterStatusDetails !== null : filterStatusDetails !== PROJECT_STATE_VERIFICATION) || filterUserDetails !== null || filterStartDateDetails !== null || filterEndDateDetails !== null || projectTagDetails !== null) ? true : false;
  const getSortingOptionFromLocalStorage = () => {
    return localStorage.getItem(SORTING_PREFERENCE) || t("Recent");
  };
  const [selectOption, setSelectOption] = useState(getSortingOptionFromLocalStorage());

  useEffect(() => {
    if (isHomeButtonClicked) {
      setSearchValue("");
      setIntialDisplay(true);
      setSearchDisplay(false);
      setDisplay(false);
      setApplyFilterData(initialFilterState);
      dispatch(setProjectIconClick(false));
    }
  }, [isHomeButtonClicked])

  useEffect(() => {
    if (roles?.application.length > 0) {
      setApplicationRoles(roles?.application)
    }
    if (roles?.projects.length > 0) {
      setProjectRoles(roles?.projects)
    }
    allProjectsRefetch();
    refetchSearchProjects();
    usersRefetch();
    projectsTagRefetch();
  })

  const { data: usersData, refetch: usersRefetch } = useQuery(GET_ALL_USERS, {
    variables:
    {
      objects:
      {
        role_type: PROJECT_USERS
      }
    }
  })
  const { data: initialStateData } = useQuery(GET_ALL_STATE);
  const { data: projectsTagData, refetch: projectsTagRefetch } = useQuery(GET_TAG_LIST);

  const stateData = verifyingPrivileges ? initialStateData?.project_status : initialStateData?.project_status.filter((e) => (e.project_status !== PROJECT_ARCHIVED))

  const {
    data: allProjectsData,
    loading: allProjectsLoading,
    refetch: allProjectsRefetch,
    called: allProjectsCalled
  } = useQuery(GET_ALL_PROJECTS, {
    variables: {
      objects: {
        filter_status: filterStatusDetails,
        filter_fromdate: filterStartDateDetails,
        filter_todate: filterEndDateDetails,
        filter_tags: projectTagDetails,
        filter_user_ids: filterUserDetails,
        orderby: selectOption == "" ? null : selectOption
      },
      filter_limit: null,
      filter_offset: null,
      user_id: instance.getActiveAccount()?.idTokenClaims?.oid
    },
    fetchPolicy: 'network-only',
  });

  const [searchingProjects, { loading: loadingSearchProjects, data: dataSearchProjects, refetch: refetchSearchProjects }] = useLazyQuery(
    SEARCH_PROJECTS,
    {
      variables: {
        shortName: `%${searchValue}%`,
        projectName: `%${searchValue}%`,
        user_id: instance.getActiveAccount()?.idTokenClaims?.oid,
        status: searchProjectsChecking
      }
    }, { fetchPolicy: 'network-only' });

  const onProjectDisplayTypeChange = (displayType) => {
    setProjectDisplayType(displayType);
  };

  /**
   * show study dialog and set snackbar
   */
  const handleCreateProjectDialog = (open, successEditProject = false) => {
    setOpen(open);
    if (successEditProject) {
      setVariant(SUCCESS);
      setSnackMessage(t("CreateProjectSuccesMessage"));
      setOpenSnack(true);
    }
  };

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  const searchProjects = (event, val) => {
    const value = val.replace(RemoveDOMElement, "").replace(RemoveMetaChar, '')
    if (value.length > 0) {
      searchingProjects();
      setIntialDisplay(false);
      setSearchDisplay(true);
      setIsPinnedClicked(!isPinnedClicked)
    }
  };

  const changeDetector = (e, value) => {
    setSearchValue(value)
    if (value === '' || value === null) {
      setIntialDisplay(true);
      setSearchDisplay(false);
    }
  }

  const openFilterComponent = () => {
    setDisplay(!display)
  }

  const handleChange = (item) => {
    if (item?.label) {
      setSelectOption(item?.label);
      setSortingOptionInLocalStorage(item?.label);
    }
  }

  const setSortingOptionInLocalStorage = (option) => {
    localStorage.setItem(SORTING_PREFERENCE, option);
  };

  return {
    projectDisplayType,
    listOfProjects,
    setListOfProjects,
    open,
    setOpen,
    onProjectDisplayTypeChange,
    handleCreateProjectDialog,
    setVariant,
    setSnackMessage,
    setOpenSnack,
    openSnack,
    variant,
    snackMessage,
    handleSnackClose,
    openFilterComponent,
    display,
    allProjectsData,
    searchProjects,
    initialDisplay,
    searchDisplay,
    dataSearchProjects,
    loadingSearchProjects,
    changeDetector,
    applyFilterData,
    setApplyFilterData,
    selectedTagName,
    setSelectedTagName,
    searchValue,
    refetchSearchProjects,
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
    selectOption
  };
};

export default useProjectManagement;
