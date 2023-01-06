import { useMutation, useQuery } from "@apollo/client";
import { useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { CREATE_PROJECT } from "../../../../../core/services/dataService/projects/mutations";
import { GET_ALL_STUDY } from "../../../../../core/services/dataService/studyManagement/queries";
import {
  INVALID,
  VALID,
  ERROR,
  CLICK_AWAY,
  NAME_SCHEMA,
  SHORT_NAME_SCHEMA,
} from "../../../../../core/constants";
import { useEffect } from "react";
import { GET_COUNTRIES } from "../../../../../core/services/dataService/shared/queries";
import { GET_ALL_PROJECTS } from "../../../../../core/services/dataService/projects/queries";
import { useMsal } from "@azure/msal-react";

const useCreateNewProject = (props) => {
  const [open, setOpen] = useState(false);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("");
  const [snackMessage, setSnackMessage] = useState("");

  const [listOfTags, setListOfTags] = useState([]);
  const [name, setName] = useState("");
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



  const [createNewProject, { loading, error }] =
    useMutation(CREATE_PROJECT, {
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
            user_id: instance.getActiveAccount()?.idTokenClaims?.oid
          },
        }]
    });
  const { data } = useQuery(GET_ALL_STUDY);
  useEffect(() => {
    countryData.data?.country.map(
      (data) => {
        return setCountryList(prevValue => [...prevValue, { label: data.country_name, selected: false }])
      });
    setListOfStation([{ stationName: "", stationCountry: '' }, { stationName: "", stationCountry: '' }]);
    if (!loading && data?.study?.length > 0) {
      const studyData = data?.study.map((item, itemIndex) => {
        return { name: item.name + " " + '(' + item.short_name + ')', checked: true, study_id: item.study_id };
      });
      setStudyData(studyData)
    }
  }, [countryData, data]);
  useEffect(() => {
    if (createProjectFlag) {
      handleStationCheck();
    }
  }, [stations, studyData]);

  /**
 * Function to add tag
 * @param   {<array>} tag
 * 
 */
  const onAddTag = (tag) => {
    setListOfTags(prevValue => [...prevValue, { name: tag.name.trim(), value: tag.value.trim() }]);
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
    name: yup.string().required(t("ProjectTitleReqMessage")).max(50, t('TitleLimitErrMessage')).trim(),
    shortName: yup.string().required(t("ProjectShortTitleReqMessage")).max(4, t('ShortTitleLimitErrMessage')).trim(),
  };

  stations.map((element, index) => {
    schemaDetails["stationName" + index] = yup
      .string()
      .required(t("StationNameReqMessage")).max(100, t('StationLimitErrMessage')).trim();
    schemaDetails['stationCountry' + index] = yup.string().required(t("CountryNameReqMessage"));
  });

  const schema = yup.object().shape(schemaDetails);

  /**
  * Function to add stations dynamically
  */

  const addStation = () => {
    setListOfStation([
      ...stations,
      { stationName: '', stationCountry: '' },
    ]);
  };
  const addStationName = (event, index) => {
    const newStaion = stations.map((item, itemIndex) => {
      if (parseInt(index) === parseInt(itemIndex)) {
        return { ...item, stationName: event.target.value };
      }
      return item;
    })


    setListOfStation(newStaion);
  };
  const addStationCountry = (value, index) => {
    const newCountry = countryList.map((item) => {
      if (item.label === value) {
        return { ...item, label: value, selected: true };
      }
      return item;
    })
    const newStaion = stations.map((item, itemIndex) => {
      if (parseInt(index) === parseInt(itemIndex)) {
        return { ...item, stationCountry: newCountry };
      }
      return item;
    })


    setListOfStation(newStaion);
  };
  const removeStation = (index) => { 
    setListOfStation(
      stations.filter((item, itemIndex) => {
        return index !== itemIndex;
      })
    );
  }
  const studySelectionCheck = (event, name) => {
    const newStudyData = studyData.map((item) => {
      if (name === item.name) {
        return { ...item, checked: event.target.checked };
      }
      return item;
    });
    setStudyData(newStudyData);
  }
  const studyCountCheck = () => {
    let count = 0;
    studyData?.map(obj => {
      if (obj.checked) {
        count++;
      }
    });
    return count;
  }
  const getFilteredStudyId = () => {
    const study = [];
    studyData?.filter((item) => {
      if (item.checked === true) {
        study.push(item.study_id)
      }
    })
    return study;
  }
  const filteredStations = () => {
    const filteredStation = stations.filter((item, itemIndex) => {
      return item.stationName !== '' && item.stationCountry !== "";
    });
    const newfilteredStation = filteredStation.map((item) => {
      return { ...item, stationCountry: getStationCountry(item.stationCountry) };
    });
    const newStations = newfilteredStation.map((item) => {
      return { station_name: item.stationName, country_name: item.stationCountry };
    });
    return newStations;
  }
  const getStationCountry = (stationCountry) => {
    let label;
    const newfilteredStation = stationCountry.map((item) => {
      if (item.selected === true) {
        label = item.label;
      }
    });
    return label;
  }
  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
    getValues
  } = useForm({
    resolver: yupResolver(schema),
  });

  /**
   * Function to display error message
   */
  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  /**
   * Function to display error message
   */  const parseStatusMessage = (name) => {
    return errors?.[name]?.message || "";
  };
  const handleStationCheck = () => {
    setCreateProjectFlag(true);
    let stationsValue = filteredStations();
    setStationCount(stationsValue?.length);
    let studyCount = studyCountCheck();
    setStudyCount(studyCount);
  }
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
    if (stationsValue?.length >= 2 && studiesId?.length >= 1) {
      const getNewProjectResponse = createNewProject({
        variables: {
          objects: {
            project_name: data.name,
            short_name: data.shortName,
            status: "DRAFT",
            selected_studies: "{" + studiesId.join() + "}",
            project_stations: {
              data: stationsValue
            },
            tags: { data: listOfTags },
          },
        },
      });

      getNewProjectResponse.then(
        (res) => {
          props.handleCreateProjectDialog(false, true);
        },
        (err) => {
          setVariant(ERROR);
          setSnackMessage(t("CreateProjectFailedMessage"));
          setOpenSnack(true);
        }
      );
      return false;
    };
  }
  /**
   * Function to close the popup on cancel button.
   */
  const handleCancelDialog = () => {
    if (getValues(NAME_SCHEMA) || getValues(SHORT_NAME_SCHEMA) || isDirty === true) {
      setConfirmationDialog(true);
    }
    else {
      props.handleCreateProjectDialog(false);
      reset();
    }

  };

/**
 * <Function to close snackbar>
 * @param   {<type>} reason <description>
 */  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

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
    openSnack,
    variant,
    snackMessage,
    onAddTag,
    onDeleteTag,
    listOfTags,
    handleCancelDialog,
    handleSnackClose,
    stations,
    addStation,
    countryData,
    setListOfStation,
    name,
    setName,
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
    studyCount
  };
};

export default useCreateNewProject;
