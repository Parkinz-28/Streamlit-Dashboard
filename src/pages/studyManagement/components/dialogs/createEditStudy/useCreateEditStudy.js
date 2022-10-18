import { CREATE_STUDY } from "../../../../../core/services/dataService/studyManagement/mutations";
import { useMutation } from "@apollo/client";
import { useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';


const useCreateEditStudy = (props) => {
  const [createStudyData, { data, loading, error }] = useMutation(CREATE_STUDY);
  const [listOfTags, setListOfTags] = useState([]);
  const { t } = useTranslation();
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState('default');
  const [snackMessage, setSnackMessage] = useState('');
  const schema = yup.object().shape({
    name: yup.string().required(t('StudyNameReqMessage')),
    shortName: yup.string().required(t('ShortNameReqMessage')),
  });
  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    setValue
  } = useForm({
    resolver: yupResolver(schema)
  });
  const parseStatus = (name) => {
    return errors?.[name] ? "invalid" : "valid";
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
  const onSubmit = (data) => {
    const createEditStudyResponce = createStudyData({
      variables: {
        objects: {
          name: data.name,
          description: data.description,
          short_name: data.shortName,
          tags: { data: listOfTags }
        }
      }
    });
    createEditStudyResponce.then(res => {
      setVariant('success');
      setSnackMessage(t("createStudySuccesMessage"));
      setOpenSnack(true);
      props.handleCreateStudyDialog(false);
    }, err => {
      setVariant('error');
      setSnackMessage(t("createStudyFailedMessage"));
      setOpenSnack(true);
    });
    return false;
  };

  const handleSnackClose = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenSnack(false);
    props.handleCreateStudyDialog(false);
  };

  const handleCloseStudyDialog = () => {
    props.handleCreateStudyDialog(false);
  }

  const handleCancelBtn = () => {
    const confirmText = t('onCancelConfimationMessage')
    const res = window.confirm(confirmText);
    if (res) {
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