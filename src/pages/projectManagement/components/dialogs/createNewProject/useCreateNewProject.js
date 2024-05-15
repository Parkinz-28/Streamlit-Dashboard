import { useEffect, useState } from "react";
import { useMsal } from "@azure/msal-react";
import { useMutation, useQuery, useLazyQuery } from "@apollo/client";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { GET_USER_ROLE_PRIVILEGES } from "@core/services/dataService/role/queries";
import { useDispatch, useSelector } from "react-redux";
import { setPrivileges } from "@app/appSlice";
import {
  GET_PINNED_PROJECTS, GET_ALL_STUDIES_IN_PROJECT
} from "@core/services/dataService/projects/queries";
import {
  CREATE_PROJECT,
  EDIT_PROJECT,
} from "@core/services/dataService/projects/mutations";
import { GET_ALL_STUDY } from "@core/services/dataService/studyManagement/queries";
import {
  INVALID,
  VALID,
  NAME_SCHEMA,
  SHORT_NAME_SCHEMA,
  ENTER,
  ACTIVE,
  PROJECT_UNIQUENESS_CHECK,
  ONSHORE
} from "@core/constants";
import { GET_COUNTRIES, GET_ENVIRONMENTS, GET_CONFIGURATIONS } from "@core/services/dataService/shared/queries";
import { GET_ALL_PROJECTS, GET_PINNED_PROJECTS } from "@core/services/dataService/projects/queries";
import { RemoveDOMElement } from "@core/utilities/regex";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { projectConfigClickHandle } from "@pages/workflowManagement/components/store/workspaceSlice";

const useCreateNewProject = (props) => {
  const [open, setOpen] = useState(false);
  
  const { displayErrorSnackBar } = useSnackBarService();
  const [listOfTags, setListOfTags] = useState([]);
  const [name, setName] = useState("");
  const [shortName, setShortName] = useState("");
  const [countryList, setCountryList] = useState([]);
  const [environmentList, setEnvironmentList] = useState([]);
  const [configurationList, setConfigurationList] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState([]);
  const [selectedConfiguration, setSelectedConfiguration] = useState([]);
  const [selectedEnvironment, setSelectedEnvironment] = useState([]);
  const [stations, setListOfStation] = useState([]);
  const [isDirty, setIsDirty] = useState(false);
  const [stationCount, setStationCount] = useState();
  const [studyData, setStudyData] = useState();
  const [createProjectFlag, setCreateProjectFlag] = useState();
  const [studyCount, setStudyCount] = useState();
  const { t } = useTranslation();
  const countryData = useQuery(GET_COUNTRIES);
  const environmentData = useQuery(GET_ENVIRONMENTS);
  const configurationData = useQuery(GET_CONFIGURATIONS);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const { instance } = useMsal();
  const [defaultValues, setDefaultValue] = useState({});
  const [isConfigChange, setIsConfigChange] = useState(false);
  const [changedContextData, setChangedContextData] = useState(props?.selectedProjectData ? props?.selectedProjectData : []);
  const [isPublicProject, setIsPublicProject] = useState(props?.selectedProjectData?.visibility &&  props?.selectedProjectData?.visibility === t("Public") ? true : false);
  const dispatch = useDispatch();
  const isNewProject =
    Object.keys(props?.selectedProjectData || {}).length === 0;
  const checkProjectConfigClicked = useSelector(
      (state) => state.workspaceStore.isProjectConfigClicked
    );

  const [createNewProject, { loading, error }] = useMutation(CREATE_PROJECT, {
    refetchQueries: [
      {
        query: GET_ALL_PROJECTS,
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
            filter_tags: null,
            filter_user_ids: null,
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

  const [updateProject] = useMutation(EDIT_PROJECT, {
    refetchQueries: [
      {
        query: GET_ALL_PROJECTS,
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
            filter_tags: null,
            filter_user_ids: null,
          },
          filter_limit: null,
          filter_offset: null,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid,
        },
      },
    ],
  });
  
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
    countryData.data?.country.map((data) => {
      return setCountryList((prevValue) => [
        ...prevValue,
        { label: data.country_name, selected: false },
      ]);
    });
    if (!loading && data?.study?.length > 0) {
      const studyData = data?.study.map((item, itemIndex) => {
        const isSelected =
          props?.selectedProjectData?.selected_studies?.includes(item.study_id);
        return {
          name: item.name.toUpperCase() === item.short_name.toUpperCase() ? item.name : item.name + " " + "(" + item.short_name + ")",
          checked: isNewProject ? true : isSelected,
          study_id: item.study_id,
        };
      });
      setStudyData(studyData);
    }
  }, [countryData, data]);

  useEffect(() => {
    environmentData.data?.environment.map((data) => {
      return setEnvironmentList((prevValue) => [
        ...prevValue,
        { label: data.environment_name, 
          selected: data.environment_name == ONSHORE
        }
      ]);
    });  
    if (!loading && data?.study?.length > 0) {
      const studyData = data?.study.map((item, itemIndex) => {
        const isSelected =
          props?.selectedProjectData?.selected_studies?.includes(item.study_id);
        return {
          name: item.name.toUpperCase() === item.short_name.toUpperCase() ? item.name : item.name + " " + "(" + item.short_name + ")",
          checked: isNewProject ? true : isSelected,
          study_id: item.study_id,
        };
      });
      setStudyData(studyData);
      const defaultEnvironment = addDefaultEnvironment();
      setListOfStation([...stations, { stationName: "", stationCountry: "", stationEnvironment: defaultEnvironment, stationConfiguration: "" }]);
    }
  }, [environmentData, data]);
  
  useEffect(() => {
    configurationData.data?.configuration_station.map((data) => {
      return setConfigurationList((prevValue) => [
        ...prevValue,
        { label: data.configuration_name, selected: false },
      ]);
    });
    if (!loading && data?.study?.length > 0) {
      const studyData = data?.study.map((item, itemIndex) => {
        const isSelected =
          props?.selectedProjectData?.selected_studies?.includes(item.study_id);
        return {
          name: item.name.toUpperCase() === item.short_name.toUpperCase() ? item.name : item.name + " " + "(" + item.short_name + ")",
          checked: isNewProject ? true : isSelected,
          study_id: item.study_id,
        };
      });
      setStudyData(studyData);
    }
  }, [configurationData, data]);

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
      setDefaultValue({
        name: props?.selectedProjectData?.project_name,
        shortName: props?.selectedProjectData?.short_name,
        stationName: props?.selectedProjectData?.project_stations?.map(
          (i) => i.station_name
        ),
        stationCountry: props?.selectedProjectData?.project_stations?.map(
          (i) => i.country_name
        ),
        stationEnvironment: props?.selectedProjectData?.project_stations?.map(
          (i) => i.environment_name
        ),
        stationConfiguration: props?.selectedProjectData?.project_stations?.map(
          (i) => i.configuration_name
        ),
      });
      setValue(NAME_SCHEMA, props?.selectedProjectData?.project_name);
      setValue(SHORT_NAME_SCHEMA, props?.selectedProjectData?.short_name);
      props?.selectedProjectData?.project_stations?.map((i, index) =>
        setValue("stationName" + index, i.station_name)
      );
      props?.selectedProjectData?.project_stations?.map((i, index) =>
        setValue("stationCountry" + index, i.country_name)
      );
      props?.selectedProjectData?.project_stations?.map((i, index) =>
        setValue("stationEnvironment" + index, i.environment_name)
      );
      props?.selectedProjectData?.project_stations?.map((i, index) =>
        setValue("stationConfiguration" + index, i.configuration_name)
      );

      const stationData = props?.selectedProjectData?.project_stations;
      stationData?.map((i) => i.station_name);
      const newStations = stationData?.map((item, index) => {
                
        let tempCountryList = countryData.data?.country.map((data) => {
          return { label: data.country_name, selected: false };
        });
        let ind = tempCountryList.findIndex((val) => {
          return val.label === item.country_name;
        });
        tempCountryList[ind].selected = true;

        let tempEnvironmentList = environmentData.data?.environment.map((data) => {
          return { label: data.environment_name, selected: false };
        });
        let envInd = tempEnvironmentList.findIndex((val) => {
          return val.label === item.environment_name;
        });
        if(envInd >= 0) 
          tempEnvironmentList[envInd].selected = true;

        let tempConfigurationList = configurationData.data?.configuration_station.map((data) => {
          return { label: data.configuration_name, selected: false };
        });
        let configInd = tempConfigurationList.findIndex((val) => {
          return val.label === item.configuration_name;
        });        
        if(configInd >= 0) 
          tempConfigurationList[configInd].selected = true ;

        return {
          stationName: item?.station_name,
          stationCountry: tempCountryList,
          stationEnvironment: tempEnvironmentList,
          stationConfiguration: tempConfigurationList,
        };
      });
      setListOfStation([...newStations]);
    } else {
      const defaultEnvironment = addDefaultEnvironment();
      setListOfStation([{ stationName: "", stationCountry: "", stationEnvironment: defaultEnvironment, stationConfiguration: "" }]);
    }
  }, [countryList,environmentList,configurationList]);

  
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

  useEffect(() => 
    pinnedProjectRefetch()
  );
  const { refetch: pinnedProjectRefetch } = useQuery(GET_PINNED_PROJECTS, {
    variables: {
      userid: instance.getActiveAccount()?.idTokenClaims?.oid,
    },
  });
  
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
    const uniqueEnvironmentListObject = environmentList?.map(JSON.stringify);
    const uniqueEnvironmentSet = new Set(uniqueEnvironmentListObject);
    const uniqueEnvironmentArray = Array.from(uniqueEnvironmentSet).map(
      JSON.parse
    );
    const defaultEnvironment = uniqueEnvironmentArray.map((item) => {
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

  //Schema to display validation message
  let schemaDetails = {
    name: yup
      .string()
      .required(t("ProjectTitleReqMessage"))
      .max(50, t("TitleLimitErrMessage"))
      .trim(),
    shortName: Object.keys(props?.selectedProjectData || {}).length
      ? yup
          .string()
          .required(t("ProjectShortTitleReqMessage"))
          .max(10, t("ShortTitleLimitErrMessage"))
          .trim()
      : null,
  };

  stations.forEach((element, index) => {
    schemaDetails["stationName" + index] = yup
      .string()
      .required(t("StationNameReqMessage"))
      .max(100, t("StationLimitErrMessage"))
      .trim();
    schemaDetails["stationCountry" + index] = yup
      .string()
      .required(t("CountryNameReqMessage"));
    schemaDetails["stationConfiguration" + index] = yup
      .string()
      .required(t("ConfigurationReqMessage"));
  });

  const schema = yup.object().shape(schemaDetails);


  //Function to add stations dynamically
  const addStation = () => { 
    if(props?.openEditProject){
      addStationData(changedContextData,  { stationName: "", stationCountry: "", stationEnvironment: ONSHORE , stationConfiguration: "" });
    }
    const defaultEnvironment = addDefaultEnvironment();
    setListOfStation([...stations, { stationName: "", stationCountry: "", stationEnvironment: defaultEnvironment, stationConfiguration: "" }]);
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
    const newCountry = countryList.map((item) => {
      if (item.label === value) {
        return { ...item, label: value, selected: true };
      }
      return item;
    });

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
      changeStationData(changedContextData, index, t("EnvName"), value);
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
      changeStationData(changedContextData, index, t("ConfigName"), value);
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
    if(props?.openEditProject){
      removeStationData(changedContextData,  index);
    }
    setListOfStation(
      stations.filter((item, itemIndex) => {
        return index !== itemIndex;
      })
    );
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
    studyData?.map((obj) => {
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
    const newfilteredStation = filteredStation.map((item) => {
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
    stationCountry.map((item) => {
      if (item.selected === true) {
        label = item.label;
      }
    });
    return label;
  };

  const getStationEnvironment = (stationEnvironment) => {
    let label;
    stationEnvironment.map((item) => {
      if (item.selected === true) {
        label = item.label;
      }
    });
    return label;
  };

  const getStationConfiguration = (stationConfiguration) => {
    let label;
    stationConfiguration.map((item) => {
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
    resolver: yupResolver(schema),
  });

  function handleKeyUp(event) {
    //key code for enter
    if (event.keyCode === 13) {
      event.preventDefault();
      event.target.blur();
    }
  }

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
    if (errors.length) {
      return;
    }

    let stationsValue = isNewProject ? filteredStations() : filteredEditStations();

    if (!stationsValue?.length ) {
      displayErrorSnackBar(t("MinStationRequiredMsg"));
      return; 
    }
    
    let studiesId = getFilteredStudyId();

    let getNewProjectResponse;
    if (stationsValue?.length >= 1 && studiesId?.length >= 1 && isDirty ) {
        getNewProjectResponse = createNewProject({
          variables: {
            projectid: !isNewProject ? props.projectId : null,
            projectDetails: {
              project_name: data.name.replace(RemoveDOMElement, ""),
              short_name: !isNewProject ? data?.shortName : '',
              selected_studies:  studiesId,
              visibility: isPublicProject ? t("Public") : t("Private"),
              stations: stationsValue,
            }
          },
        });
    }
    else {
      props.handleCreateProjectDialog(false, true);
    }
    getNewProjectResponse?.then(
      (res) => {
        props.handleCreateProjectDialog(false, true);
        if(!checkProjectConfigClicked){ 
          props.allProjectsRefetch();
        }
        getLazyPrivilege();
        dispatch(projectConfigClickHandle(false));
      }).catch(error => {
        const displayErrorMessage = isNewProject
          ? error?.message?.includes(PROJECT_UNIQUENESS_CHECK) ?  t("CreateProjectDuplicateMessage") : t("CreateProjectFailedMessage")
          : t("EditProjectFailedMessage");
        displayErrorSnackBar(displayErrorMessage)
      })
  }

  //Function to close the popup on cancel button.
  const handleCancelDialog = () => {
    if (
      defaultValues.name != getValues(NAME_SCHEMA) ||
      defaultValues.shortName != getValues(SHORT_NAME_SCHEMA) ||
      isDirty === true
    ) {
      setConfirmationDialog(true);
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
  }

  return {
    open,
    setOpen,
    setValue,
    errors,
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
    countryData,
    environmentData,
    configurationData,
    setListOfStation,
    name,
    setName,
    setShortName,
    selectedCountry,
    setSelectedCountry,
    selectedEnvironment,
    setSelectedEnvironment,
    selectedConfiguration,
    setSelectedConfiguration,
    countryList,
    environmentList,
    configurationList,
    setIsDirty,
    openConfirmationDialog,
    setConfirmationDialog,
    removeStation,
    addStationName,
    addStationCountry,
    addStationEnvironment,
    addStationConfiguration,
    stationCount,
    studyData,
    studySelectionCheck,
    studyCountCheck,
    handleStationCheck,
    studyCount,
    onKeyDownInput,
    handleKeyUp,
    handlePublicSwitch,
    isPublicProject,
    checkProjectConfigClicked,
    isConfigChange
  };
};

export default useCreateNewProject;
