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

  // const countryList = [];

  // listOfCountries?.forEach(
  //   (prop, index) => (countryList[index] = { label: prop, selected: false })
  // );

  // useEffect(() => {
  //   setListOfStation([{ stationName: "", stationCountry: [...countryList] }]);
  // }, []);

  useEffect(() => {
    const listOfCountries = countryData.data?.country.map(
      (data) => data.country_name
    );
    listOfCountries?.forEach(
      (prop, index) => (countryList[index] = { label: prop, selected: false })
    );
    setCountryList([...countryList]);
    setListOfStation([{ stationName: "", stationCountry: countryList }]);
    console.log("stations", stations);
    // countryData.then((res) => {
    //   if (res && res.data && res.data.country) {
    //     let dta = res.data.country;
    //     setCountryList([...dta]);
    //     console.log("setCountryList", countryList)
    //   }
    // });
  }, []);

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
    name: yup.string().required(t("StudyNameReqMessage")),
    shortName: yup.string().required(t("ShortNameReqMessage")),
  };

  // stations.map((element, index) => {
  //   schemaDetails["stationName" + index] = yup
  //     .string()
  //     .required(t("StationNameReqMessage"));
  //   // schemaDetails['stationCountry' + index] = yup.array().required("Select country").min(1);
  // });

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

  // const handleCountryDropdownValue = (station) => {
  //   console.log('stations in handle', station.map(i => i.stationCountry))
  //   setListOfStation(station.map(i => i.stationCountry))
  //   }

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,

    // watch,
    // register
    //   reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    return errors?.[name]?.message || "";
  };

  // console.log('stations', data)

  const onSubmit = (data) => {
    console.log("data from mutation", data);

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
            data: data.keys(),
            // [
            //   {
            //     station_name: "Hub1",
            //     country_name: "India",
            //   },
            //   {
            //     station_name: "Hub2",
            //     country_name: "Sweden",
            //   },.
            // ],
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
    // const confirmText = t('OnCancelConfimationMessage')
    // const res = window.confirm(confirmText);
    // if (res && data !== undefined) {
    props.handleCreateProjectDialog(false);
    //   reset();
    // }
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
    // handleCountryDropdownValue,
    name,
    setName,
    selectedCountry,
    setSelectedCountry,
    countryList,
  };
};

export default useCreateNewProject;
