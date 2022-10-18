import { CREATE_STUDY } from "../../../../../core/services/dataService/studyManagement/mutations";
import { useMutation } from "@apollo/client";
import { useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';

const useEditStudy = (props) => {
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
      return item.tagName !== tagName;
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
      setSnackMessage('success msf');
      setOpenSnack(true);
      props.setOpen(false);
    }, err => {
      setVariant('error');
      setSnackMessage('error mes');
      setOpenSnack(true);
    });
    return false;
  };

  const handleSnackClose = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenSnack(false);
  };

  return {
    createStudyData, loading, error, data,
    onSubmit, listOfTags, setListOfTags, parseStatus,
    parseStatusMessage, onAddTag, onDeleteTag,
    schema, handleSubmit, control, setValue, handleSnackClose, openSnack, variant, snackMessage
  };
};

export default useEditStudy;