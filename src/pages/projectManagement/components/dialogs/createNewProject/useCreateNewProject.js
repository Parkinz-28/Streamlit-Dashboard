import { useEffect, useState, useCallback } from "react";
import { useMsal } from "@azure/msal-react";
import { useMutation, useQuery, useLazyQuery } from "@apollo/client";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { GET_USER_ROLE_PRIVILEGES } from "@core/services/dataService/role/queries";
import { useDispatch, useSelector } from "react-redux";
import { setPrivileges } from "@app/appSlice";
import { CREATE_PROJECT } from "@core/services/dataService/projects/mutations";
import { GET_ALL_STUDY } from "@core/services/dataService/studyManagement/queries";
import {
  INVALID,
  VALID,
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
  const [stations, setListOfStation] = useState([]);
  const [isDirty, setIsDirty] = useState(false);
  const [stationCount, setStationCount] = useState();
  const [studyData, setStudyData] = useState();
  const [createProjectFlag, setCreateProjectFlag] = useState();
  const [studyCount, setStudyCount] = useState();
  const countryData = useQuery(GET_COUNTRIES);
  const environmentData = useQuery(GET_ENVIRONMENTS);
  const configurationData = useQuery(GET_CONFIGURATIONS);
  const { instance } = useMsal();
  const [isConfigChange, setIsConfigChange] = useState(false);
  const [changedContextData, setChangedContextData] = useState(props?.selectedProjectData ? props?.selectedProjectData : []);
  const [isPublicProject, setIsPublicProject] = useState(toggleStatus);
  const [isStandardApproved,setIsStandardApproved] = useState(!isAdminOrSuper && props?.selectedProjectData?.project_visibility_request_status === PENDING_APPROVAL);
  const [defaultValues, setDefaultValue] = useState({});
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
    if (createProjectFlag) {
      handleStationCheck();
    }
  }, [stations, studyData]);


  useEffect(() => {
    if (
      Object.keys(props?.selectedProjectData || {}).length !== 0 &&
      countryList?.length > 0 && environmentList?.length > 0 && configurationList?.length > 0
    ) {
      const {project_name, short_name, project_stations } = props.selectedProjectData;
      const mappedStations = project_stations?.map((station, index) =>{
        let tempCountryList = countryData.data?.country.map(data=>({
          label : data.country_name,
          selected : data.country_name === station.country_name
        }));
        let tempEnvironmentList = environmentData.data?.environment.map(data => ({
          label : data.environment_name,
          selected : data.environment_name === station.environment_name
        }));
        let tempConfigurationList = configurationData.data?.configuration_station.map(data => ({
          label : data.configuration_name,
          selected : data.configuration_name === station.configuration_name
        }));
        return {
          stationName : station.station_name,
          stationCountry : tempCountryList,
          stationEnvironment : tempEnvironmentList,
          stationConfiguration : tempConfigurationList
        }
      });
      setDefaultValue({
        name: project_name,
        short_name: short_name,
        stationName: project_stations.map(i => i.station_name),
        stationCountry:  project_stations.map(i => i.country_name),
        stationEnvironment: project_stations.map(i => i.environment_name),
        stationConfiguration: project_stations.map(i => i.configuration_name),
      });
      setValue(NAME_SCHEMA , project_name);
      setValue(SHORT_NAME_SCHEMA, short_name);

      project_stations.forEach((station, index)=>{
        setValue(`stationName${index}`, station.station_name);
        setValue(`stationCountry${index}`, station.country_name);
        setValue(`stationEnvironment${index}`, station.environment_name);
        setValue(`stationConfiguration${index}`, station.configuration_name);
      });
      setListOfStation(mappedStations);
    } else {
      const defaultEnvironment = addDefaultEnvironment();
      setListOfStation([{ stationName: "", stationCountry: "", stationEnvironment: defaultEnvironment, stationConfiguration: "" }]);
    }             
  }, [props?.selectedProjectData, countryList,environmentList,configurationList]);

  const compareProjectData = ()=>{
    const prevSetting = JSON.stringify(props?.selectedProjectData || []);
    const currSetting  = JSON.stringify(changedContextData);
    setIsConfigChange(prevSetting !== currSetting);
  }

  const changeStationData = (jsonData, index, key, newValue)=>{
    if(index >=0 && index < jsonData?.project_stations?.length){
      if(jsonData?.project_stations?.[index].hasOwnProperty(key)){
        const value = JSON.parse(JSON.stringify(jsonData));
        value.project_stations[index][key] = newValue;
        setChangedContextData(value);
      }
    }
  }

  useEffect(()=>{
    compareProjectData();
  },[changedContextData])

  const addStationData = (jsonData, newStation)=>{
    const updatedJsonData = JSON.parse(JSON.stringify(jsonData));
    updatedJsonData.project_stations.push(newStation);
    setChangedContextData(updatedJsonData);
  }

  const removeStationData = (jsonData, index)=>{
    if(index >= 0 && index < jsonData.project_stations.length){
      const updatedJsonData = JSON.parse(JSON.stringify(jsonData))
      updatedJsonData.project_stations.splice(index, 1);
      setChangedContextData(updatedJsonData);
    }
  }

  const checkStudiesData = (jsonData, value)=>{
    const updatedJsonData = JSON.parse(JSON.stringify(jsonData))
    if(updatedJsonData?.selected_studies?.includes(value)){
      updatedJsonData.selected_studies.splice(updatedJsonData?.selected_studies?.indexOf(value), 1);
    }else{
      updatedJsonData.selected_studies.push(value);
    }
    setChangedContextData(updatedJsonData);
  }
 
  //Function to add default environment
  const addDefaultEnvironment = () => {
    const defaultEnvironment = environmentList.map((item) => {
      if (item.label === ONSHORE) {
        return { ...item, label: ONSHORE, selected: true };
      }
      return item;
    });
    return defaultEnvironment;
  }  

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

  // dynamically generate validation schema and update
  const generateSchema = useCallback(() => {
    let schemaDetails = {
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
    };
  
    stations.forEach((element, index) => {
      schemaDetails["stationName" + index] = yup
        .string()
        .required(t("Projects.StationNameReqMessage"))
        .max(100, t("Projects.StationLimitErrMessage"))
        .trim();
      schemaDetails["stationCountry" + index] = yup
        .string()
        .required(t("Projects.CountryNameReqMessage"));
      schemaDetails["stationConfiguration" + index] = yup
        .string()
        .required(t("Projects.ConfigurationReqMessage"));
    });
  

    return yup.object().shape(schemaDetails);
  },[stations, props?.selectedProjectData]);


  //Function to add stations dynamically
  const addStation = () => { 
    if(props?.openEditProject){
      addStationData(changedContextData,  { stationName: "", stationCountry: "", stationEnvironment: ONSHORE , stationConfiguration: "" });
    }
    const defaultEnvironment = addDefaultEnvironment();
    setListOfStation([...stations, { stationName: "", stationCountry: "", stationEnvironment: defaultEnvironment, stationConfiguration: "" }]);
    
    // Scrolling to bottom after clicking on add station button
    const element = document.getElementById("newProjectDetailsDialog")
    window.requestAnimationFrame(function() {
      element.scrollTop = element.scrollHeight;
   });
  };

  const addStationName = (event, index) => {
    const newStaion = stations.map((item, itemIndex) => {
      if (parseInt(index) === parseInt(itemIndex)) {
        return { ...item, stationName: event.target.value };
      }
      return item;
    });
    setIsDirty(true);

    setListOfStation(newStaion);
  };

  const addStationCountry = (value, index) => {
    let countryChanged = false;
    const newCountry = countryList.map((item) => {
      if (item.label === value && !item.selected) {
        countryChanged = true;
        return { ...item, selected: true };
      }
      return item;
    });
    if(!countryChanged){
      return;
    }
    const newStaion = stations.map((item, itemIndex) => {
      if (parseInt(index) === parseInt(itemIndex)) {
        return { ...item, stationCountry: newCountry };
      }

      return item;
    });
    setListOfStation(newStaion);
  };

  const addStationEnvironment = (value, index) => {
    if(props?.openEditProject){
      changeStationData(changedContextData, index, t("Projects.EnvName"), value);
    }
    const newEnvironment = environmentList.map((item) => {
      if (item.label === value) {
        return { ...item, label: value, selected: true };
      }
      else { 
        return { ...item, label: item.label, selected: false };
      }
    });
    
    const newStation = stations.map((item, itemIndex) => {
      if (parseInt(index) === parseInt(itemIndex)) {
        return { ...item, stationEnvironment: newEnvironment };
      }
      return item;
    });

    setListOfStation(newStation);
  };

  const addStationConfiguration = (value, index) => {
    if(props?.openEditProject){
      changeStationData(changedContextData, index, t("Projects.ConfigName"), value);
    }
    const newConfiguration = configurationList.map((item) => {
      if (item.label === value) {
        return { ...item, label: value, selected: true };
      }
      return item;
    });
    
    const newStation = stations.map((item, itemIndex) => {
      if (parseInt(index) === parseInt(itemIndex)) {
        return { ...item, stationConfiguration: newConfiguration };
      }
      return item;
    });

    setListOfStation(newStation);
  };

  const removeStation = (index) => {
    if (props?.openEditProject) {
      removeStationData(changedContextData, index);
    };

    const currentValues = getValues();
    // removing stations form the list
    const updatedStations = stations.filter((_, i) => i !== index);
    setListOfStation(updatedStations);

    const updatedValues = {};
    // re-indexing the form values and errors and preserving validation errors for fields that are still invalid
    Object.entries(currentValues).forEach(([key, value]) => {
      if (key.startsWith("station")) {
        const stationIndex = parseInt(key.replace(/\D/g, ""), 10);
        if (stationIndex < index) {
          updatedValues[key] = value;
        } else if (stationIndex > index) {
          updatedValues[key.replace(stationIndex.toString(), (stationIndex - 1).toString())] = value;
        }
      } else {
        updatedValues[key] = value;
      }
    });

    // reset the form based on updated values 
    Object.entries(updatedValues).forEach(([key, value]) => {
      setValue(key, value, { shouldDirty: true, shouldValidate: true });
    });
  };
  
  const studySelectionCheck = (event, name, studyId) => {
    const newStudyData = studyData?.map((item) => {
      if (name === item.name) {
        return { ...item, checked: event.target.checked };
      }
      return item;
    });
    if(props?.openEditProject){
      checkStudiesData(changedContextData, studyId);
    }
    setStudyData(newStudyData);
  };

  const studyCountCheck = () => {
    let count = 0;
    studyData?.forEach((obj) => {
      if (obj.checked) {
        count++;
      }
    });
    return count;
  };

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
    const filteredStation = stations.filter((item, itemIndex) => {      
      return item.stationName !== "" && item.stationCountry !== "" && item.stationEnvironment !== "" && item.stationConfiguration !== "";
    });
    const newfilteredStation = filteredStation.map((item, index) => {
      return {
        ...item,
        stationCountry: getStationCountry(item.stationCountry),
        stationEnvironment: getStationEnvironment(item.stationEnvironment),
        stationConfiguration: getStationConfiguration(item.stationConfiguration),
      };
    });
    const newStations = newfilteredStation.map((item, index) => {
      return {
        station_name: item.stationName.replace(RemoveDOMElement, ""),
        country_name: item.stationCountry,
        environment_name: item.stationEnvironment,
        configuration_name: item.stationConfiguration,
        station_shortname: `S${`${index+1}`}`
      };
    });
    return newStations;
  };

  const filteredEditStations = () => {
    const filteredStation = stations.filter((item, itemIndex) => {
      return item.stationName !== "" && item.stationCountry !== "" && item.stationEnvironment !== ""  && item.stationConfiguration !== "";
    });
    const newfilteredStation = filteredStation.map((item) => {
      return {
        ...item,
        stationCountry: getStationCountry(item.stationCountry),
        stationEnvironment: getStationEnvironment(item.stationEnvironment),
        stationConfiguration: getStationConfiguration(item.stationConfiguration),
      };
    });
    const newStations = newfilteredStation.map((item,index) => {
      return {
        station_name: item.stationName.replace(RemoveDOMElement, ""),
        country_name: item.stationCountry,
        environment_name: item.stationEnvironment,
        configuration_name: item.stationConfiguration,
        project_id: props.projectId,
        station_shortname: `S${`${index+1}`}`
      };
    });
    return newStations;
  };

  const getStationCountry = (stationCountry) => {
    let label;
    stationCountry.forEach((item) => {
      if (item.selected === true) {
        label = item.label;
      }
    });
    return label;
  };

  const getStationEnvironment = (stationEnvironment) => {
    let label;
    stationEnvironment.forEach((item) => {
      if (item.selected === true) {
        label = item.label;
      }
    });
    return label;
  };

  const getStationConfiguration = (stationConfiguration) => {
    let label;
    stationConfiguration.forEach((item) => {
      if (item.selected === true) {
        label = item.label;
      }
    });
    return label;
  };
  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
    getValues,
  } = useForm({
    resolver: yupResolver(generateSchema()),
  });

  //Function to display error message
  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  //Function to handle form changes on enter button.
  const onKeyDownInput = (event) => {
    if (event.key === ENTER) {
      handleSubmit(onSubmit());
    }
  };

  //Function to display error message
  const parseStatusMessage = (name) => {
    // Return the error message if it exists, or an empty string if there is no error.
    return errors?.[name]?.message || "";
  };
  const handleStationCheck = () => {
    setCreateProjectFlag(true);
    let stationsValue = filteredStations();
    setStationCount(stationsValue?.length);
    let studyCount = studyCountCheck();
    setStudyCount(studyCount);
  };

  //Function to send Study data from to server.
  const onSubmit = (data) => {
    if (errors.length || loading) {
      return;
    }

    let stationsValue = isNewProject ? filteredStations() : filteredEditStations();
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
    if (
      defaultValues.name != getValues(NAME_SCHEMA) ||
      defaultValues.short_name != getValues(SHORT_NAME_SCHEMA) ||
      isDirty === true
    ) {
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
    parseStatusMessage,
    parseStatus,
    handleSubmit,
    onSubmit,
    onAddTag,
    onDeleteTag,
    listOfTags,
    handleCancelDialog,
    stations,
    addStation,
    countryList,
    environmentList,
    configurationList,
    setIsDirty,
    removeStation,
    addStationName,
    addStationCountry,
    addStationEnvironment,
    addStationConfiguration,
    stationCount,
    studyData,
    studySelectionCheck,
    handleStationCheck,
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
    rejectHandler
  };
};

export default useCreateNewProject;
