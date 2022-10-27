import { useMutation, useQuery } from "@apollo/client";
import { useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useForm, useFieldArray } from "react-hook-form";
import { CREATE_PROJECT } from "../../../../../core/services/dataService/projects/mutations";
import {
  INVALID,
  VALID,
  ERROR,
  CLICK_AWAY,
} from "../../../../../core/constants";
import { useEffect } from "react";
import { GET_COUNTRIES } from "../../../../../core/services/dataService/shared/queries";

const useCreateNewProject = (props) => {
  const [open, setOpen] = useState(false);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("");
  const [snackMessage, setSnackMessage] = useState("");
  const [createNewProject, { data, loading, error }] =
    useMutation(CREATE_PROJECT);
  const [listOfTags, setListOfTags] = useState([]);
  const [name, setName] = useState("");
  const [countryList, setCountryList] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState([]);
  const [stations, setListOfStation] = useState([]);

  const { t } = useTranslation();
  const countryData = useQuery(GET_COUNTRIES);

  useEffect(() => {
    const listOfCountries = countryData.data?.country.map(
      (data) => data.country_name
    );
    listOfCountries?.map(
      (prop) => {setCountryList(prevValue => [...prevValue, {label: prop, selected: false }])
});
    setListOfStation([{ stationName: "", stationCountry: countryList }]);
  }, [countryData]);

  const onAddTag = (tag) => {
    listOfTags.push(tag);
  };

  const onDeleteTag = (tagName) => {
    setListOfTags(
      listOfTags.filter((item) => {
        return item.name !== tagName;
      })
    );
  };

  let schemaDetails = {
    name: yup.string().required(t("StudyNameReqMessage")).max(50, t('NameLimitErrMessage')).trim(),
    shortName: yup.string().required(t("ShortNameReqMessage")).max(4, t('ShortNameLimitErrMessage')).trim(),
  };

  stations.map((element, index) => {
    schemaDetails["stationName" + index] = yup
      .string()
      .required(t("StationNameReqMessage"));
    schemaDetails['stationCountry' + index] = yup.string().required(t("CountryNameReqMessage"));
  });

  const schema = yup.object().shape(schemaDetails);

  /**
   * Close Study dialog
   */
  const handleCloseProjectDialog = () => {
    props.handleCreateProjectDialog(false);
  };

  const addStation = () => {
    setListOfStation([
      ...stations,
      { stationName: name, stationCountry: [...countryList] },
    ]);
  };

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

  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    return errors?.[name]?.message || "";
  };


  const onSubmit = (data) => {
    console.log("data from mutation", data);
    let stationsValue = []
    stations.map((item, index) => {
      let obj = {station_name: data['stationName' + index], country_name: data['stationCountry' + index]}
      stationsValue.push(obj)
    })

    if (errors.length) {
      return;
    }

    const getNewProjectResponse = createNewProject({
      variables: {
        objects: {
          project_name: data.name,
          short_name: data.shortName,
          status: "DRAFT",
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

  const handleCancelDialog = () => {
    if (getValues('name') || getValues('shortName') || getValues('stationName') || getValues('stationCountry')) {
      const confirmText = t('OnCancelConfimationMessage')
      const res = window.confirm(confirmText);
      if (res) {
      props.handleCreateProjectDialog(false);
        reset();
      }
    } 
    else {
      props.handleCreateProjectDialog(false)
      reset();
    }
    
  };

  const handleSnackClose = (event, reason) => {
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
    handleCloseProjectDialog,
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
  };
};

export default useCreateNewProject;
