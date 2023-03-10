import { useEffect, useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import {
  INVALID, VALID, NAME_SCHEMA, DESCRIPTION, STATE_SCHEMA,
  INPUT_CHECK_SCHEMA, OUTPUT_CHECK_SCHEMA,
  MAX_DESCRIPTION_LIMIT, MAX_NAME_LIMIT, SUCCESS,
} from "../../../../../core/constants";
import { GET_COMPUTING_STATE, GET_DATA_MODEL } from "../../../../../core/services/dataService/studyManagement/tasks/queries";
import { useQuery } from "@apollo/client";
import { taskStatusEnum } from "../../../../../core/enums";
import { CLOSE } from "../../../../../core/constants";

const useDataModel = (props) => {
  const [listOfTags, setListOfTags] = useState([]);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [dataModelState, setDataModelState] = useState([]);
  const [newGroupState, setNewGroupState] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [createParameter, setCreateParameter] = useState(false);
  const { t } = useTranslation();
  const { data, loading, error } = useQuery(GET_COMPUTING_STATE);

  const _modelData = [
    {
      "dm_id": "",
      "reference": "",
      "name": "",
      "description": "",
      "state": "",
      "study_id": "",
      "study_resource_group_id": "",
      "tags": [
        {
          "name": "",
          "value": "",
        },

      ],
      "nodes": []
    }
  ];

  const [modelData, setModelDataa] = useState(_modelData[0].nodes ?? []);

  const dataModel = useQuery(GET_DATA_MODEL, {
    variables: {
      status: taskStatusEnum.Active,
      studyId: props.selectedStudy?.study_id
    }
  });
  useEffect(() => {
    const state = [];
    const dataInOutModel = [];
    data?.task_status.map((data) => {
      state.push({
        label: data.task_status,
        selected: data.task_status == taskStatusEnum.Draft
      });
    });
    dataModel.data?.data_model.map((data) => {
      dataInOutModel.push({
        label: data.data_model_name,
        id: data.data_model_id
      })
    })

    setDataModelState(state);
    setValue(STATE_SCHEMA, taskStatusEnum.Draft);
    setValue(INPUT_CHECK_SCHEMA, false);
    setValue(OUTPUT_CHECK_SCHEMA, false);
  }, [data]);

  /**
   *  Schema for validating the form fields
   */
  const schema = yup.object().shape({
    name: yup.string().required(t('StudyNameReqMessage')).max(MAX_NAME_LIMIT, t('NameLimitErrMessage')).trim(),
    description: yup.string().max(MAX_DESCRIPTION_LIMIT, t('DescriptionLimitErrMessage')).nullable(),
    state: yup.string().required(t('DataModelStateReqMessage'))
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
    setListOfTags(prevValue => [...prevValue, { name: tag.name.trim(), value: tag.value.trim() }]);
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
  };
  /**
   * Close Study dialog
   */
  const handleDataModelDialog = () => {
    if (getValues(NAME_SCHEMA) || getValues(DESCRIPTION) || listOfTags.length !== 0) {
      setConfirmationDialog(true);
    }
    else {
      props.setDataModel(false);
      reset();
    }
  }
  const handleCreateNewGroup = () => {
    setNewGroupState(true);
  };
  const handleCreateParameter = () => {
    setCreateParameter(true);
  };
  const handleClose = (type, groupDetails = {}) => {
    if (type === CLOSE) {
      setNewGroupState(false);
    }
    if (type == SUCCESS) {
      modelData.push(
        {
          "group_id": null,
          "name": groupDetails.groupName,
          "type": "Group",
          "nodes": [
          ]
        }
      )
      setModelDataa(modelData);
      setNewGroupState(false);
    }

  };
  const handleCloseCreateParameter = (type) => {
    if (type === CLOSE) {
      setCreateParameter(false);
    }
  };
  return {
    onSubmit, listOfTags,
    parseStatus,
    parseStatusMessage, onAddTag,
    onDeleteTag, handleSubmit,
    control, setValue,
    handleDataModelDialog,
    openConfirmationDialog,
    setConfirmationDialog,
    dataModelState,
    setDataModelState,
    handleCreateNewGroup,
    newGroupState,
    handleClose,
    createParameter,
    handleCreateParameter,
    handleCloseCreateParameter,
    newGroupName,
    modelData
  };
};

export default useDataModel;