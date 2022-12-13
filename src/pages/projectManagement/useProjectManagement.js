import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { projectListDisplayType } from "../../core/enums";
import { SUCCESS, CLICK_AWAY } from "../../core/constants";
import { GET_ALL_PROJECTS, SEARCH_PROJECTS } from "../../core/services/dataService/projects/queries";
import { useQuery, useLazyQuery } from "@apollo/client";
import { useMsal } from "@azure/msal-react";
import { useSelector } from "react-redux";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjectManagement = (props) => {
  const { instance } = useMsal();
  const [projectDisplayType, setProjectDisplayType] = useState( projectListDisplayType.Grid);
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
  const roles = useSelector((appSlice)=>appSlice.appPrivileges);
  const [applyFilterData, setApplyFilterData] = useState({ 
    users : [],
    ProjectState : [],
    StudyState : [],
    date : {},
    ProjectTags : {},
    StudyTags : {}
   })
  const [selectedTagName, setSelectedTagName] = useState("")

  useEffect(() => {
    if(roles?.application.length > 0){
      setApplicationRoles(roles?.application)
    }
    if(roles?.projects.length > 0){
      setProjectRoles(roles?.projects)
    }
  })

  const onProjectDisplayTypeChange = (displayType) => {
    setProjectDisplayType(displayType);
  };

  const checking1 = applicationRoles[0]?.privileges.includes(t("ArchivingViewer"))
  const checking = checking1 ? null : "{DRAFT, ACTIVE, COMPLETED, ON_HOLD}"

  const {
    data: allProjectsData,
    loading: allProjectsLoading,
    error: allProjectsError,
  } = useQuery(GET_ALL_PROJECTS, {
    variables: {
      objects: {
        filter_status: checking,
        filter_fromdate: null,
        filter_todate: null,
        filter_tags: null,
        filter_user_ids: null,
      },
      filter_limit: null,
      filter_offset: null,
      user_id: instance.getActiveAccount()?.idTokenClaims?.oid
    },
  });

  const [searchingProjects, { loading: loadingSearchProjects, data: dataSearchProjects, refetch: refetchSearchProjects }] = useLazyQuery(
    SEARCH_PROJECTS,
    {
      variables: {
        shortName: `%${searchValue}%`,
        projectName: `%${searchValue}%`,
        user_id: instance.getActiveAccount()?.idTokenClaims?.oid
    }
  }, {fetchPolicy:'network-only'});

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
      if(val.length > 0){
      setSearchValue(val);
      searchingProjects();
      setIntialDisplay(false);
      setSearchDisplay(true);
    }
  };

  const changeDetector =(e,value)=>{
    if(value === '' || value === null){
      setIntialDisplay(true);
      setSearchDisplay(false);
    }
  }

  const openFilterComponent = () =>{
    setDisplay(!display)
  }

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
    applicationRoles
  };
};

export default useProjectManagement;
