import { CREATE_STUDY, UPDATE_STUDY } from "../../../../../core/services/dataService/studyManagement/mutations";
import { useMutation } from "@apollo/client";
import { useEffect, useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import { INVALID, VALID, ERROR, CLICK_AWAY, NAME_SCHEMA, SHORT_NAME_SCHEMA, DESCRIPTION } from "../../../../../core/constants";
import { GET_ALL_STUDY } from "../../../../../core/services/dataService/studyManagement/queries";


const useCreateEditStudy = (props) => {
  const [listOfTags, setListOfTags] = useState([]);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState('default');
  const [snackMessage, setSnackMessage] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    if (Object.keys(props.selectedStudyData).length !== 0) {
      setValue(NAME_SCHEMA, props.selectedStudyData.name);
      setValue(SHORT_NAME_SCHEMA, props.selectedStudyData.short_name);
      setValue(DESCRIPTION, props.selectedStudyData.description);
      props.selectedStudyData.tags.map((tag) => {
        const { name, value } = tag;
        listOfTags.push({ name, value });
      });
      setListOfTags(listOfTags);
    }
  }, []);

  /**
   * updated new created study to the server and refetch the all study data from server
   */
  const [createStudyData, { data, loading, error }] = useMutation(CREATE_STUDY, {
    refetchQueries: [{
      query: GET_ALL_STUDY
    }]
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
    name: yup.string().required(t('StudyNameReqMessage')),
    shortName: yup.string().required(t('ShortNameReqMessage')),
  });

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    setValue,
    getValues
  } = useForm({
    resolver: yupResolver(schema)
  });
  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    return errors?.[name]?.message || "";
  };

  const onAddTag = (tag) => {
    listOfTags.push(tag);
  }

  const onDeleteTag = (tagName) => {
    setListOfTags(listOfTags.filter((item) => {
      return item.name !== tagName;
    }));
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
          objects: {
            study_id: props.selectedStudyData.study_id,
            name: data.name,
            description: data.description,
            short_name: data.shortName,
            tags: { data: listOfTags }
          }
        }
      });
    }
    createEditStudyResponce.then(res => {
      props.handleCreateStudyDialog(false, true);
    }, err => {
      setVariant(ERROR);
      setSnackMessage(t("CreateStudyFailedMessage"));
      setOpenSnack(true);
    });

    return false;
  };


  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  /**
   * Close Study dialog
   */
  const handleCloseStudyDialog = () => {
    if (getValues('name') || getValues('shortName')) {
      const confirmText = t('OnCancelConfimationMessage')
      const res = window.confirm(confirmText);
      if (res) {
        props.handleCreateStudyDialog(false);
        reset();
      }
      else {
        props.handleCreateStudyDialog(true);
      }
    }
    else {
      props.handleCreateStudyDialog(false);
      reset();
    }
  }

  /**
   * Close Study dialog on cancel button click and show the confirmation alert before closing the dialog
   */
  const handleCancelBtn = () => {
    if (getValues('name') || getValues('shortName')) {
      const confirmText = t('OnCancelConfimationMessage')
      const res = window.confirm(confirmText);
      if (res) {
        props.handleCreateStudyDialog(false);
        // props.setOpenDialog(false);
        reset();
      } else {
        props.handleCreateStudyDialog(true);
      }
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
    handleCloseStudyDialog, handleCancelBtn
  };
};

export default useCreateEditStudy;