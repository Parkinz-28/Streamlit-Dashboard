import { useEffect, useState } from "react";
import { useMsal } from "@azure/msal-react";
import { useMutation, useQuery } from "@apollo/client";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useForm } from "react-hook-form";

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
  PROJECT_UNIQUENESS_CHECK
} from "@core/constants";
import { GET_COUNTRIES } from "@core/services/dataService/shared/queries";
import { GET_ALL_PROJECTS } from "@core/services/dataService/projects/queries";
import { RemoveDOMElement } from "@core/utilities/regex";
import useSnackBarService from "@core/utilities/useSnackBarService";

const useCreateNewProject = (props) => {
  const [open, setOpen] = useState(false);
  
  const { displayErrorSnackBar } = useSnackBarService();
  const [listOfTags, setListOfTags] = useState([]);
  const [name, setName] = useState("");
  const [shortName, setShortName] = useState("");
  const [countryList, setCountryList] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState([]);
  const [stations, setListOfStation] = useState([]);
  const [isDirty, setIsDirty] = useState(false);
  const [stationCount, setStationCount] = useState();
  const [studyData, setStudyData] = useState();
  const [createProjectFlag, setCreateProjectFlag] = useState();
  const [studyCount, setStudyCount] = useState();
  const { t } = useTranslation();
  const countryData = useQuery(GET_COUNTRIES);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const { instance } = useMsal();
  const [defaultValues, setDefaultValue] = useState({});
  const [keyDownValue, setKeyDownValue] = useState("");
  const [isPublicProject, setIsPublicProject] = useState(props?.selectedProjectData?.visibility &&  props?.selectedProjectData?.visibility === t("Public") ? true : false);
  const isNewProject =
    Object.keys(props?.selectedProjectData || {}).length === 0;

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
    if (createProjectFlag) {
      handleStationCheck();
    }
  }, [stations, studyData]);

  useEffect(() => {
    if (
      Object.keys(props?.selectedProjectData || {}).length !== 0 &&
      countryList?.length > 0
    ) {
      setDefaultValue({
        name: props?.selectedProjectData?.project_name,
        shortName: props?.selectedProjectData?.short_name,
        stationName: props?.selectedProjectData?.project_stations.map(
          (i) => i.station_name
        ),
        stationCountry: props?.selectedProjectData?.project_stations.map(
          (i) => i.country_name
        ),
      });
      setValue(NAME_SCHEMA, props?.selectedProjectData?.project_name);
      setValue(SHORT_NAME_SCHEMA, props?.selectedProjectData?.short_name);
      props?.selectedProjectData?.project_stations.map((i, index) =>
        setValue("stationName" + index, i.station_name)
      );
      props?.selectedProjectData?.project_stations.map((i, index) =>
        setValue("stationCountry" + index, i.country_name)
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
        return {
          stationName: item?.station_name,
          stationCountry: tempCountryList,
        };
      });
      setListOfStation([...newStations]);
    } else {
      setListOfStation([{ stationName: "", stationCountry: "" }]);
    }
  }, [countryList]);

  /**
   * Function to add tag
   * @param   {<array>} tag
   *
   */
  const onAddTag = (tag) => {
    setListOfTags((prevValue) => [
      ...prevValue,
      { name: tag.name.trim(), value: tag.value.trim() },
    ]);
  };

  /**
   * Function to delete tag
   * @param   {<type>} tagName
   * @return  {<object>} deleted tag
   */
  const onDeleteTag = (tagName) => {
    setListOfTags(
      listOfTags.filter((item) => {
        return item.name !== tagName;
      })
    );
  };

  /**
   * Schema to display validation message
   */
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

  stations.map((element, index) => {
    schemaDetails["stationName" + index] = yup
      .string()
      .required(t("StationNameReqMessage"))
      .max(100, t("StationLimitErrMessage"))
      .trim();
    schemaDetails["stationCountry" + index] = yup
      .string()
      .required(t("CountryNameReqMessage"));
  });

  const schema = yup.object().shape(schemaDetails);

  /**
   * Function to add stations dynamically
   */

  const addStation = () => {
    setListOfStation([...stations, { stationName: "", stationCountry: "" }]);
  };
  const addStationName = (event, index) => {
    const newStaion = stations.map((item, itemIndex) => {
      if (parseInt(index) === parseInt(itemIndex)) {
        return { ...item, stationName: event.target.value };
      }
      return item;
    });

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
  const removeStation = (index) => {
    setListOfStation(
      stations.filter((item, itemIndex) => {
        return index !== itemIndex;
      })
    );
  };
  const studySelectionCheck = (event, name) => {
    const newStudyData = studyData.map((item) => {
      if (name === item.name) {
        return { ...item, checked: event.target.checked };
      }
      return item;
    });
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
      return item.stationName !== "" && item.stationCountry !== "";
    });
    const newfilteredStation = filteredStation.map((item) => {
      return {
        ...item,
        stationCountry: getStationCountry(item.stationCountry),
      };
    });
    const newStations = newfilteredStation.map((item, index) => {
      return {
        station_name: item.stationName.replace(RemoveDOMElement, ""),
        country_name: item.stationCountry,
        station_shortname: `S${`${index+1}`}`
      };
    });
    return newStations;
  };

  const filteredEditStations = () => {
    const filteredStation = stations.filter((item, itemIndex) => {
      return item.stationName !== "" && item.stationCountry !== "";
    });
    const newfilteredStation = filteredStation.map((item) => {
      return {
        ...item,
        stationCountry: getStationCountry(item.stationCountry),
      };
    });
    const newStations = newfilteredStation.map((item,index) => {
      return {
        station_name: item.stationName.replace(RemoveDOMElement, ""),
        country_name: item.stationCountry,
        project_id: props.projectId,
        station_shortname: `S${`${index+1}`}`
      };
    });
    return newStations;
  };
  const getStationCountry = (stationCountry) => {
    let label;
    const newfilteredStation = stationCountry.map((item) => {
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

  /**
   * Function to display error message
   */
  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  /**
   * Function to handle form changes on enter button.
   */
  const onKeyDownInput = (event) => {
    if (event.key === ENTER) {
      handleSubmit(onSubmit());
    }
  };
  /**
   * Function to display error message
   */ const parseStatusMessage = (name) => {
    return errors?.[name]?.message || "";
  };
  const handleStationCheck = () => {
    setCreateProjectFlag(true);
    let stationsValue = filteredStations();
    setStationCount(stationsValue?.length);
    let studyCount = studyCountCheck();
    setStudyCount(studyCount);
  };
  /**
   * send Study data from to server.
   * @param {object} data <store the study form data>
   */
  const onSubmit = (data) => {
    if (errors.length) {
      return;
    }
    let stationsValue = filteredStations();
    let studiesId = getFilteredStudyId();
    let getNewProjectResponse;
    if (stationsValue?.length >= 1 && studiesId?.length >= 1) {
      if (isNewProject) {
        getNewProjectResponse = createNewProject({
          variables: {
            objects: {
              project_name: data.name.replace(RemoveDOMElement, ""),
              status: ACTIVE,
              selected_studies: "{" + studiesId.join() + "}",
              visibility: isPublicProject ? t("Public") : t("Private"),
              project_stations: {
                data: stationsValue,
              },
              tags: { data: listOfTags },
            },
          },
        });
      } else {
        let stationsValue = filteredEditStations();
        let studiesID = getFilteredStudyId();
        getNewProjectResponse = updateProject({
          variables: {
            projectid: props.projectId,
            projectname:
              keyDownValue.length > 0
                ? keyDownValue.replace(RemoveDOMElement, "")
                : data.name,
            shortname: data.shortName,
            visibility: isPublicProject ? t("Public") : t("Private"),
            selectstudies: "{" + studiesID.join() + "}",
            objects: stationsValue,
          },
        });
        setKeyDownValue("");
      }
    }
    getNewProjectResponse?.then(
      (res) => {
        props.handleCreateProjectDialog(false, true);
        props.allProjectsRefetch();
      }).catch(error => {
        const displayErrorMessage = isNewProject
          ? error?.message?.includes(PROJECT_UNIQUENESS_CHECK) ?  t("CreateProjectDuplicateMessage") : t("CreateProjectFailedMessage")
          : t("EditProjectFailedMessage");
        displayErrorSnackBar(displayErrorMessage)
      });
  };
  /**
   * Function to close the popup on cancel button.
   */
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
    }
  };

  /**
   * Function to handle public and private project switch
   */
  const handlePublicSwitch = ()=>{
    setIsPublicProject(!isPublicProject);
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
    setListOfStation,
    name,
    setName,
    setShortName,
    selectedCountry,
    setSelectedCountry,
    countryList,
    setIsDirty,
    openConfirmationDialog,
    setConfirmationDialog,
    removeStation,
    addStationName,
    addStationCountry,
    stationCount,
    studyData,
    studySelectionCheck,
    studyCountCheck,
    handleStationCheck,
    studyCount,
    onKeyDownInput,
    setKeyDownValue,
    handleKeyUp,
    handlePublicSwitch,
    isPublicProject
  };
};

export default useCreateNewProject;
