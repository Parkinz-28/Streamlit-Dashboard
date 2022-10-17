import { CREATE_STUDY } from "../../../../../core/services/dataService/studyManagement/mutations";
import { useMutation } from "@apollo/client";
import { useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";


const useEditStudy = () => {
  const [createStudyData, { data, loading, error }] = useMutation(CREATE_STUDY);
  const [listOfTags, setListOfTags] = useState([]);

  const schema = yup.object().shape({
    name: yup.string().required("Name is required"),
    shortName: yup.string().required("ShortName is required"),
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
    console.log("data", data);
    console.log("listOfTags", listOfTags);
    const editResult = createStudyData({
      variables: {
        objects: {
          name: data.name,
          description: data.description,
          short_name: data.shortName,
          tags: { data: listOfTags }
        }
      }
    });
    console.log("editResult", editResult);
  };

  return { createStudyData, loading, error, data, onSubmit, listOfTags, setListOfTags, parseStatus, parseStatusMessage, onAddTag, onDeleteTag, schema, handleSubmit, control, setValue };
};

export default useEditStudy;