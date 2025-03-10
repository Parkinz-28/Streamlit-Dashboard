import { useEffect, useState, useMemo } from "react";
import { useMsal } from "@azure/msal-react";
import { useMutation, useQuery, useLazyQuery } from "@apollo/client";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useForm, useFieldArray } from "react-hook-form";
import { GET_USER_ROLE_PRIVILEGES } from "@core/services/dataService/role/queries";
import { useDispatch, useSelector } from "react-redux";
import { setPrivileges } from "@app/appSlice";
import { CREATE_PROJECT } from "@core/services/dataService/projects/mutations";
import { GET_ALL_STUDY } from "@core/services/dataService/studyManagement/queries";
import {
  NAME_SCHEMA,
  SHORT_NAME_SCHEMA,
  ENTER,
  PROJECT_UNIQUENESS_CHECK,
  ONSHORE,
  PENDING_APPROVAL,
  PUBLIC,
  PRIVATE,
  ARCHIVED,
  APPROVED, 
  PENDING,
  REJECTED
} from "@core/constants";
import { GET_COUNTRIES, GET_ENVIRONMENTS, GET_CONFIGURATIONS } from "@core/services/dataService/shared/queries";
import { GET_ALL_PROJECTS, GET_PINNED_PROJECTS } from "@core/services/dataService/projects/queries";
import { RemoveDOMElement } from "@core/utilities/regex";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { projectConfigClickHandle } from "@pages/workflowManagement/components/store/workspaceSlice";
import useConfirmationService from "@core/utilities/useConfirmationService";
import useControlPermissionService from "@core/controls/useControlPermissionService";

const useCreateNewProject = (props) => {
  const { t } = useTranslation();
  const { userRolePermissions, getControlPermissionWithoutContextOutdated } = useControlPermissionService();
  const { isAdministrator, isSuperAdmin } = userRolePermissions;
  const isAdminOrSuper = (isAdministrator || isSuperAdmin);
  const [isRequestApprove,setIsRequestApprove] = useState(PENDING);
  const toggleStatus = ()=> {
    
    if(props?.selectedProjectData?.project_visibility_request_status !== PENDING_APPROVAL){
      return props?.selectedProjectData?.visibility === PUBLIC;
    }
    if (isAdminOrSuper){
      setIsRequestApprove(PENDING);
      return props?.selectedProjectData?.visibility === PUBLIC;
    }
    else if(!isAdminOrSuper) {
      return props?.selectedProjectData?.new_visibility_status === PUBLIC;
    } 
    else return false;
  } 
  const { displayDefaultConfirmation } = useConfirmationService();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const [listOfTags, setListOfTags] = useState([]);
  const [countryList, setCountryList] = useState([]);
  const [environmentList, setEnvironmentList] = useState([]);
  const [configurationList, setConfigurationList] = useState([]);
  const [isDirty, setIsDirty] = useState(false);
  const [studyData, setStudyData] = useState();
  const countryData = useQuery(GET_COUNTRIES);
  const environmentData = useQuery(GET_ENVIRONMENTS);
  const configurationData = useQuery(GET_CONFIGURATIONS);
  const { instance } = useMsal();
  const [isPublicProject, setIsPublicProject] = useState(toggleStatus);
  const [isStandardApproved,setIsStandardApproved] = useState(!isAdminOrSuper && props?.selectedProjectData?.project_visibility_request_status === PENDING_APPROVAL);
  const [approveReject,setApproveReject] = useState(true);
  const [toggle, setToggle] = useState(false);
  const isPendingApproval = props?.selectedProjectData?.project_visibility_request_status === PENDING_APPROVAL;
  const isProjectNotArchived = props?.selectedProjectData?.status !== ARCHIVED;
  const isApprovalRequest = isAdminOrSuper && isProjectNotArchived && isPendingApproval && approveReject;
  
  const dispatch = useDispatch();
  const isNewProject =
    Object.keys(props?.selectedProjectData || {}).length === 0;
  const checkProjectConfigClicked = useSelector(
      (state) => state.workspaceStore.isProjectConfigClicked
    );
  const projectRole = useSelector((store) => store.permissionsStore.projectRole);
  
  const [createNewProject, { loading }] = useMutation(CREATE_PROJECT, {
    refetchQueries: [
      {
        query: GET_ALL_PROJECTS,
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
          },
          filter_limit: null,
          filter_offset: null,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid,
        },
      },
      {
        query: GET_PINNED_PROJECTS,
        variables: {
          userid: instance.getActiveAccount()?.idTokenClaims?.oid,
        },
      },
    ],
  });

  useEffect(() => {
      const parentDiv = document.querySelector('.HvDropdownList-searchContainer');
      if (parentDiv) {
        const inputElement = parentDiv.querySelector('input');
        if (inputElement) inputElement.setAttribute('autocomplete', 'off');
      }
  }, [toggle]);

  const { data } = useQuery(GET_ALL_STUDY);
  const [getLazyPrivilege, { called, loading: privLoading, data: privData }] = useLazyQuery(
    GET_USER_ROLE_PRIVILEGES,
    { fetchPolicy: "network-only" }
  );
  useEffect(() => {
    if (
      called &&
      !privLoading &&
      privData &&
      privData.get_my_privileges &&
      privData.get_my_privileges.length > 0
    ) {
      dispatch(setPrivileges(privData));
    }
  }, [privData, dispatch]);

  useEffect(() => {
    if (!loading && data?.study?.length > 0) {
      const selectedStudies = props?.selectedProjectData?.selected_studies || [];
      const studyData = data?.study.map((item) => {
        const isSelected = selectedStudies.includes(item.study_id);
        return {
          name: item.name.toUpperCase() === item.short_name.toUpperCase() ? item.name : item.name + " " + "(" + item.short_name + ")",
          checked: isNewProject ? true : isSelected,
          study_id: item.study_id,
        };
      });
      setStudyData(studyData);
    }
  }, [data]);

  useEffect(()=>{
    const countryListData = countryData?.data?.country.map(data => ({
      label: data.country_name,
      selected: false,
    }));
    
    setCountryList(countryListData);
  },[countryData])

  useEffect(() => { 
    if(environmentData.data?.environment){
      const newEnvironmentList = environmentData.data.environment.map(data => ({
        label: data.environment_name,
        selected: data.environment_name === ONSHORE
      }));
      setEnvironmentList(newEnvironmentList);
    }
  }, [environmentData]);
  
  useEffect(() => {
    if (configurationData.data?.configuration_station){
      const newConfigurationList = configurationData.data.configuration_station.map(data => ({
        label: data.configuration_name,
        selected: false
      }));
      setConfigurationList(newConfigurationList);
    }
  }, [configurationData]);

  useEffect(() => {
    if (
      Object.keys(props?.selectedProjectData || {}).length !== 0 &&
      countryList?.length > 0 && environmentList?.length > 0 && configurationList?.length > 0
    ) {
      const {project_name, short_name, project_stations } = props.selectedProjectData;

      setValue(NAME_SCHEMA , project_name);
      setValue(SHORT_NAME_SCHEMA, short_name);
      setValue('stations', project_stations.map(s => ({ 
        stationName: s.station_name, 
        stationConfiguration: s.configuration_name,
        stationEnvironment: s.environment_name,
        stationCountry: s.country_name
      })));

    } else if (Object.keys(props?.selectedProjectData || {}).length === 0) {
      setValue('stations', [{ stationName: "", stationCountry: "", stationEnvironment: ONSHORE, stationConfiguration: "" }]);
    }
  }, [props?.selectedProjectData, countryList, environmentList, configurationList]);

  //Function to add tag
  const onAddTag = (tag) => {
    setListOfTags((prevValue) => [
      ...prevValue,
      { name: tag.name.trim(), value: tag.value.trim() },
    ]);
  };

  //Function to delete tag
  const onDeleteTag = (tagName) => {
    setListOfTags(
      listOfTags.filter((item) => {
        return item.name !== tagName;
      })
    );
  };

  const schema = yup.object().shape({
    name: yup
      .string()
      .required(t("Projects.ProjectTitleReqMessage"))
      .max(50, t("Projects.TitleLimitErrMessage"))
      .trim(),
    shortName: Object.keys(props?.selectedProjectData || {}).length
      ? yup
          .string()
          .required(t("Projects.ProjectShortTitleReqMessage"))
          .max(10, t("Projects.ShortTitleLimitErrMessage"))
          .trim()
      : null,
    stations: yup.array().of(
      yup.object().shape({
        stationName: yup
          .string()
          .required(t("Projects.StationNameReqMessage"))
          .max(100, t("Projects.StationLimitErrMessage"))
          .trim(),
        stationCountry: yup
          .string()
          .required(t("Projects.CountryNameReqMessage")),
        stationConfiguration: yup
          .string()
          .required(t("Projects.ConfigurationReqMessage")),
      })
    ),
  });


  //Function to add stations dynamically
  const addStation = () => { 
    formAppendStation({ stationName: "", stationCountry: "", stationEnvironment: ONSHORE, stationConfiguration: "" })

    // Scrolling to bottom after clicking on add station button
    const element = document.getElementById("newProjectDetailsDialog")
    window.requestAnimationFrame(function() {
      element.scrollTop = element.scrollHeight;
   });
  };
  
  const studySelectionCheck = (event, name, studyId) => {
    const newStudyData = studyData?.map((item) => {
      if (name === item.name) {
        return { ...item, checked: event.target.checked };
      }
      return item;
    });
    setStudyData(newStudyData);
  };

  const studyCount = useMemo(() => {
    return studyData?.filter((item) => item.checked).length;
  }, [studyData]);

  const getFilteredStudyId = () => {
    const study = [];
    studyData?.filter((item) => {
      if (item.checked === true) {
        study.push(item.study_id);
      }
    });
    return study;
  };

  const filteredStations = () => {
    const filteredStation = getValues('stations').filter((item, itemIndex) => {
      return item.stationName !== "" && item.stationCountry !== "" && item.stationEnvironment !== ""  && item.stationConfiguration !== "";
    });
    
    const newStations = filteredStation.map((item,index) => {
      return {
        station_name: item.stationName.replace(RemoveDOMElement, ""),
        country_name: item.stationCountry,
        environment_name: item.stationEnvironment,
        configuration_name: item.stationConfiguration,
        project_id: props.projectId,
        station_shortname: `S${`${index+1}`}`
      };
    });

    if (isNewProject) {
      newStations.forEach((station) => delete station.project_id);
    }

    return newStations;
  };

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
    getValues,
    watch
  } = useForm({
    resolver: yupResolver(schema),
  });

  const { fields: stationFields, append: formAppendStation, remove: removeStation } = useFieldArray({
    control,
    name: "stations",
  });

  const watchedStations = watch('stations');
  // keep a reference for particular station fields so that the comparison function runs
  const watchedStationEnvs = watchedStations?.reduce((acc, station) => acc + station.stationEnvironment, '');
  const watchedStationConfigs = watchedStations?.reduce((acc, station) => acc + station.stationConfiguration, '');
  
  // this is to show warning to the user when anything changes that would require the workspaces to be updated
  const isConfigChange = useMemo(() => {
    if (!props?.openEditProject || !watchedStations || !studyData?.length) { return false; }

    // checks if the stations have changed in a way that would require the workspaces to be updated
    const hasStationsConfigChanged = () => {
      const originalStations = props?.selectedProjectData?.project_stations;
      const currentStations = watchedStations;

      // check if number of stations has changed
      if (originalStations.length !== currentStations.length) { return true; }

      // check if environment of configuration of any station has changed from the original
      return currentStations.some((station, index) => {
        return (
          station.stationConfiguration !== originalStations[index].configuration_name ||
          station.stationEnvironment !== originalStations[index].environment_name
        );
      });
    }

    // checks if studies have changed
    const hasStudiesChanged = () => {
      const originalStudies = props?.selectedProjectData?.selected_studies;
      const currentStudies = studyData?.filter((item) => item.checked).map((item) => item.study_id);

      return currentStudies.some((study) => !originalStudies.includes(study));
    }

    return hasStationsConfigChanged() || hasStudiesChanged();

  }, [props?.openEditProject, watchedStations, watchedStationEnvs, watchedStationConfigs, studyData]);

  //Function to handle form changes on enter button.
  const onKeyDownInput = (event) => {
    if (event.key === ENTER) {
      handleSubmit(onSubmit());
    }
  };

  //Function to send Study data from to server.
  const onSubmit = (data) => {
    if (errors.length || loading) {
      return;
    }

    let stationsValue = filteredStations();
    let studiesId = getFilteredStudyId();

    if (!studiesId?.length ) {
      return; 
    }

    if (!stationsValue?.length ) {
      return; 
    }
    
    let getNewProjectResponse;
    if (stationsValue?.length >= 1 && studiesId?.length >= 1 && isDirty ) {
        getNewProjectResponse = createNewProject({
          variables: {
            projectid: !isNewProject ? props.projectId : null,
            projectDetails: {
              project_name: data.name.replace(RemoveDOMElement, ""),
              short_name: !isNewProject ? data?.shortName : '',
              selected_studies:  studiesId,
              visibility: isPublicProject ? t("Projects.Public") : t("Projects.Private"),
              stations: stationsValue,
              isRequestApprove: isRequestApprove,
            }
          },
        });
    }
    else {
      props.handleCreateProjectDialog(false, true);
    }
    getNewProjectResponse?.then(
      (res) => {
        const changedVisibility = res?.data?.fn_manage_project[0]?.visibility;
        if(!isNewProject && isAdministrator && projectRole === null && changedVisibility === PRIVATE) {
          displaySuccessSnackBar(t("SnackBar.RequestSuccessMessageOnPrivate"));
          props.handleCreateProjectDialog(false, true, false);
        }else{
          props.handleCreateProjectDialog(false, true);
        };
        if(!checkProjectConfigClicked){ 
          props.allProjectsRefetch();
          props.assignedToYouProjectsRefetch();
        }
        getLazyPrivilege();
        dispatch(projectConfigClickHandle(false));
      }).catch(error => {
        const editprojectfailed = error?.message?.includes(PROJECT_UNIQUENESS_CHECK) ?  t("SnackBar.CreateProjectDuplicateMessage") : t("SnackBar.EditProjectFailedMessage");
        const displayErrorMessage = isNewProject
          ? error?.message?.includes(PROJECT_UNIQUENESS_CHECK) ?  t("SnackBar.CreateProjectDuplicateMessage") : t("SnackBar.CreateProjectFailedMessage")
          : editprojectfailed;
        displayErrorSnackBar(displayErrorMessage)
      })
  }

  //Function to close the popup on cancel button.
  const handleCancelDialog = () => {
    if (isDirty === true) {
      displayDefaultConfirmation({ onSubmitCallBackFn:() => { props.handleCreateProjectDialog();} })
    } else {
      props.handleCreateProjectDialog(false);
      reset();
      dispatch(projectConfigClickHandle(false));
    }
  };

  //Function to handle public and private project switch
  const handlePublicSwitch = ()=>{
    setIsPublicProject(!isPublicProject);
    setIsDirty(true);
    if(!isAdminOrSuper) {
      setIsStandardApproved(!isStandardApproved);
    }
  }
 
  const approveHandler = () => {
    setIsPublicProject(!isPublicProject);
    setIsDirty(true);
    setIsRequestApprove(APPROVED);
    setApproveReject(false);
  }

  const rejectHandler = () => {
    setIsDirty(true);
    setApproveReject(false);
    setIsRequestApprove(REJECTED);
  }

  return {
    setValue,
    control,
    handleSubmit,
    onSubmit,
    onAddTag,
    onDeleteTag,
    listOfTags,
    handleCancelDialog,
    addStation,
    countryList,
    environmentList,
    configurationList,
    setIsDirty,
    removeStation,
    studyData,
    studySelectionCheck,
    studyCount,
    onKeyDownInput,
    handlePublicSwitch,
    isPublicProject,
    checkProjectConfigClicked,
    isConfigChange,
    isProjectNotArchived,
    isNewProject,
    approveReject,
    isStandardApproved,
    isAdminOrSuper,
    loading,
    isAdministrator,
    setToggle,
    getControlPermissionWithoutContextOutdated,
    isApprovalRequest,
    getValues,
    approveHandler,
    rejectHandler,
    errors,
    stationFields
  };

};

export default useCreateNewProject;
