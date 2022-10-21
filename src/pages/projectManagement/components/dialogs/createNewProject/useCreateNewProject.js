import { useMutation } from "@apollo/client";
import { useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from 'react-i18next';
import * as yup from "yup";
import { useForm, useFieldArray } from "react-hook-form";
import { CREATE_PROJECT } from "../../../../../core/services/dataService/projects/mutations";
import { INVALID, VALID, ERROR, CLICK_AWAY } from "../../../../../core/constants";
import { useEffect } from "react";

const useCreateNewProject = (props) => {

    const [open, setOpen] = useState(false);
    const [openSnack, setOpenSnack] = useState(false)
    const [variant, setVariant] = useState('')
    const [snackMessage, setSnackMessage] = useState('')
    const [createNewProject, { data, loading, error }] = useMutation(CREATE_PROJECT);
    const [listOfTags, setListOfTags] = useState([])
    const [listOfStation, setListOfStation] = useState([{stationName: '', stationCountry: ''}])
    const { t } = useTranslation();
  
   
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
  
    const schema = yup.object().shape({
        name: yup.string().required(t('StudyNameReqMessage')),
        shortName: yup.string().required(t('ShortNameReqMessage')),
        stationName: yup.string().required(t('StationNameReqMessage')),
        // stations: yup.array().of(
        //     yup.object().shape({
        //         stationName: yup.string().required('station name required'),
        //         stationCountry: yup.array().required("Select country").min(1)
        //     })
        // ),
        // stationCountry: yup.array().required("Select country").min(1)
      });

   /**
   * Close Study dialog
   */
  const handleCloseProjectDialog = () => {
    props.handleCreateProjectDialog(false);
  }

  const addStation = () => {
    setListOfStation([...listOfStation, {stationName:'', stationCountry: ''}])
  }
  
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

    // const { fields, append } = useFieldArray({ name: 'stations', control });
    // const numberOfStations = watch('numberOfStations');
    // useEffect(() => {
    //     // update field array when ticket number changed
    //     const newVal = parseInt(numberOfStations || 0);
    //     const oldVal = fields.length;
    //     if (newVal > oldVal) {
    //         // append tickets to field array
    //         for (let i = oldVal; i < newVal; i++) {
    //             append({ stationName: '', stationCountry: '' });
    //         }
    //     }
    // }, [numberOfStations]);
    const parseStatus = (name) => {
      return errors?.[name] ? INVALID : VALID;
    };
  
    const parseStatusMessage = (name) => {
      return errors?.[name]?.message || "";
    };
  
    const onSubmit = (data) => {
      console.log('data from mutation', data)
  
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
              data: [
                {
                  station_name: data.stationName,
                  country_name: data.stationCountry,
                },
              ],
            },
            tags: {data: listOfTags },
          },
        },
      });
  
      getNewProjectResponse.then( res =>
        {props.handleCreateProjectDialog(false, true)},
        err => {
            setVariant(ERROR);
            setSnackMessage(t("CreateProjectFailedMessage"));
            setOpenSnack(true);;
        }
      );
      return false;
    };

    const handleCancelDialog =() => {
        // const confirmText = t('OnCancelConfimationMessage')
        // const res = window.confirm(confirmText);
        // if (res && data !== undefined) {
          props.handleCreateProjectDialog(false);
        //   reset();
        // }
    }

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
      listOfStation,
      addStation,
      //   fields,
      // numberOfStations,
      // append,
      // register,
    //   countryList,
    //   setCountryList
    };
  };
  
  export default useCreateNewProject;