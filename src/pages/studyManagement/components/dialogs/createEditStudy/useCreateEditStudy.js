import { CREATE_STUDY, UPDATE_STUDY } from "../../../../../core/services/dataService/studyManagement/mutations";
import { useMutation } from "@apollo/client";
import { useEffect, useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import { INVALID, VALID, ERROR, CLICK_AWAY, NAME_SCHEMA, SHORT_NAME_SCHEMA, DESCRIPTION } from "../../../../../core/constants";
import { GET_ALL_STUDY } from "../../../../../core/services/dataService/studyManagement/queries";
import { GET_ALL_STUDY_ROLE } from "../../../../../core/services/dataService/role/queries";
import { entityType } from "../../../../../core/enums";


const useCreateEditStudy = (props) => {
  const [listOfTags, setListOfTags] = useState([]);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState('default');
  const [snackMessage, setSnackMessage] = useState('');
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const { t } = useTranslation();
  const [defaultValues, setDefaultValue] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  useEffect(() => {
    if (Object.keys(props.selectedStudyData).length !== 0) {
      setDefaultValue({
        name: props.selectedStudyData.name,
        description: props.selectedStudyData.description,
        shortName: props.selectedStudyData.short_name
      });
      setValue(NAME_SCHEMA, props.selectedStudyData.name);
      setValue(SHORT_NAME_SCHEMA, props.selectedStudyData.short_name);
      setValue(DESCRIPTION, props.selectedStudyData.description);
      props.selectedStudyData.tags.map((tag) => {
        setListOfTags(prevValue => [...prevValue, { name: tag.name.trim(), value: tag.value.trim() }]);
      });
    }
  }, []);

  /**
   * updated new created study to the server and refetch the all study data from server
   */
  const [createStudyData, { data, loading, error }] = useMutation(CREATE_STUDY, {
    refetchQueries: [{ query: GET_ALL_STUDY }, { query: GET_ALL_STUDY_ROLE }]
  });

  const [updateStudyData, { updateData, updateStudyloading, updateStudyerror }] = useMutation(UPDATE_STUDY, {
    refetchQueries: [{
      query: GET_ALL_STUDY
    }]
  });


  /**
   *  Schema for validating the form fields
   */
  const schema = yup.object().shape({
    name: yup.string().required(t('StudyNameReqMessage')).max(60, t('NameLimitErrMessage')).trim(),
    shortName: yup.string().required(t('ShortNameReqMessage')).max(4, t('ShortNameLimitErrMessage')).trim(),
    description: yup.string().max(500, t('DescriptionLimitErrMessage')).nullable(),
  });

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    setValue,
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

  const onAddTag = (tag) => {
    setListOfTags(prevValue => [...prevValue, { name: tag.name.trim(), value: tag.value.trim() }]);
    setIsDirty(true);
  }

  const onDeleteTag = (tagName) => {
    setListOfTags(listOfTags.filter((item) => {
      return item.name !== tagName;
    }));
    setIsDirty(true);
  }

  /**
   * send Study data from to server.
   * @param {object} data <store the study form data>
   */
  const onSubmit = (data) => {
    let createEditStudyResponce;
    if (Object.keys(props.selectedStudyData).length === 0) {
      createEditStudyResponce = createStudyData({
        variables: {
          objects: {
            name: data.name,
            description: data.description,
            short_name: data.shortName,
            tags: { data: listOfTags }
          }
        }
      });
    }
    else {
      createEditStudyResponce = updateStudyData({
        variables: {
          study_id: props.selectedStudyData.study_id,
          study_data: {
            name: data.name,
            short_name: data.shortName,
            description: data.description
          },
          tagged_data:
            listOfTags.map((item) => {
              return {
                name: item.name,
                value: item.value,
                entity_id: props.selectedStudyData.study_id,
                entity_type: entityType.STUDY
              }
            })
        }
      });
    }
    createEditStudyResponce.then(res => {
      let saveObj = {
        description: data.description,
        name: data.name,
        short_name: data.shortName,
        study_id: props.selectedStudyData.study_id ? props.selectedStudyData.study_id : res.data.insert_study.returning[0].study_id,
        tags: listOfTags
      }
      props.handleCreateStudyDialog(false, true, saveObj);
    }, err => {
      setVariant(ERROR);
      setSnackMessage(t("CreateStudyFailedMessage"));
      setOpenSnack(true);
    });

  };


  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  /**
   * Close Study dialog
   */
  const handleCloseStudyDialog = () => {
    if ((defaultValues.name != getValues(NAME_SCHEMA)) || (defaultValues.description != getValues(DESCRIPTION)) || (defaultValues.shortName != getValues(SHORT_NAME_SCHEMA)) || isDirty) {
      setConfirmationDialog(true);
    }
    else {
      props.handleCreateStudyDialog(false);
      reset();
    }
  }

  return {
    loading, error,
    data, onSubmit, listOfTags,
    parseStatus,
    parseStatusMessage, onAddTag,
    onDeleteTag, handleSubmit,
    control, setValue, handleSnackClose, openSnack, variant,
    snackMessage,
    handleCloseStudyDialog,
    openConfirmationDialog,
    setConfirmationDialog
  };
};

export default useCreateEditStudy;