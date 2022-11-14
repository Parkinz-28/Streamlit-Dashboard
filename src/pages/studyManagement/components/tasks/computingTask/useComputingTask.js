import { useEffect, useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import {
  INVALID, VALID, NAME_SCHEMA, DESCRIPTION, CLICK_AWAY, STATE_SCHEMA, OS_SCHEMA, ERROR, MAX_TIMEOUT_LIMIT,
  TIMEOUT_SCHEMA, MEASURE_SCHEMA, APPLICATION_TYPE_SCHEMA, INPUT_CHECK_SCHEMA, OUTPUT_CHECK_SCHEMA, SUCCESS,
  MAX_DESCRIPTION_LIMIT, MAX_NAME_LIMIT, COMPUTING, MIN_TIMEOUT_LIMIT, DEFAULT_TIMEOUT_VALUE
} from "../../../../../core/constants";
import { GET_COMPUTING_STATE, GET_OPERATING_SYSTEM, GET_APPLICATION_TYPE, GET_DATA_MODEL } from "../../../../../core/services/dataService/studyManagement/tasks/queries";
import { CREATE_COMPUTING_TASK, UPDATE_COMPUTING_TASK } from "../../../../../core/services/dataService/studyManagement/tasks/mutations";
import { useMutation, useQuery } from "@apollo/client";
import { taskStatusEnum, computingOSEnum, computingApplicationEnum, computingMesureEnum } from "../../../../../core/enums";

const useComputingTask = (props) => {
  const [listOfTags, setListOfTags] = useState([]);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState('default');
  const [snackMessage, setSnackMessage] = useState('');
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [computingState, setComputingState] = useState([]);
  const [osListData, setOsListData] = useState([]);
  const [appTypeData, setAppTypeData] = useState([]);
  const [inputModel, setInputModel] = useState([]);
  const [outputModel, setOutputModel] = useState([]);
  const [measureList, setMeasureList] = useState([]);
  const { t } = useTranslation();
  const { data, loading, error } = useQuery(GET_COMPUTING_STATE);
  const osList = useQuery(GET_OPERATING_SYSTEM);
  const appType = useQuery(GET_APPLICATION_TYPE);
  const [isDirty, setIsDirty] = useState(false);

  const dataModel = useQuery(GET_DATA_MODEL, {
    variables: {
      status: taskStatusEnum.Active,
      studyId: props.selectedStudy?.study_id
    }
  });
  const [createComputingTask] = useMutation(CREATE_COMPUTING_TASK);
  const [updateComputingTask] = useMutation(UPDATE_COMPUTING_TASK);


  useEffect(() => {
    const state = [];
    const os = [];
    const app = [];
    const dataInOutModel = [];
    const measureValue = [
      { label: computingMesureEnum.Milliseconds },
      { label: computingMesureEnum.Seconds },
      { label: computingMesureEnum.Minutes },
      { label: computingMesureEnum.Hours, selected: true },
    ]
    data?.task_status.map((data) => {
      if (data.task_status !== taskStatusEnum.Disabled) {
        state.push({
          label: data.task_status,
          selected: data.task_status == taskStatusEnum.Draft
        });
      }
    });
    osList.data?.platform_type.map((data) => {
      os.push({
        label: data.platform_type,
        selected: (data.platform_type == computingOSEnum.Linux)
      });
    });
    appType.data?.computing_app_type.map((data) => {
      app.push({
        label: data.computing_app_type,
        selected: (data.computing_app_type == computingApplicationEnum.Matlab)
      })
    });
    dataModel.data?.data_model.map((data) => {
      dataInOutModel.push({
        label: data.data_model_name,
        id: data.data_model_id
      })
    })

    setComputingState(state);
    setOsListData(os);
    setAppTypeData(app);
    setInputModel(dataInOutModel);
    setOutputModel(dataInOutModel);
    setMeasureList(measureValue);
    setValue(STATE_SCHEMA, taskStatusEnum.Draft);
    setValue(OS_SCHEMA, computingOSEnum.Linux);
    setValue(APPLICATION_TYPE_SCHEMA, computingApplicationEnum.Matlab);
    setValue(TIMEOUT_SCHEMA, DEFAULT_TIMEOUT_VALUE);
    setValue(MEASURE_SCHEMA, computingMesureEnum.Hours);
    setValue(INPUT_CHECK_SCHEMA, false);
    setValue(OUTPUT_CHECK_SCHEMA, false);
  }, [data, osList.data, appType.data, dataModel.data]);

  /**
   *  Schema for validating the form fields
   */
  const schema = yup.object().shape({
    name: yup.string().required(t('StudyNameReqMessage')).max(MAX_NAME_LIMIT, t('NameLimitErrMessage')).trim(),
    description: yup.string().max(MAX_DESCRIPTION_LIMIT, t('DescriptionLimitErrMessage')).nullable(),
    state: yup.string().required(t('ComputingStateReqMessage')),
    operatingSystem: yup.string().required(t('ComputingOSReqMessage')),
    applicationType: yup.string().required(t('ComputingAppReqMessage')),
    inputModel: yup.string().required(t('ComputingInputReqMessage')),
    outputModel: yup.string().required(t('ComputingOutputReqMessage')),
    measure: yup.string().required(t('ComputingMeasureReqMessage')),
    timeout: yup.number().required(t('ComputingTimeoutMessage')).min(MIN_TIMEOUT_LIMIT, t('ComputingTimeoutLimitMessage')).max(MAX_TIMEOUT_LIMIT, t('ComputingTimeoutLimitMessage')).transform((cv, ov) => {
      return ov.trim() === '' ? undefined : cv;
    }).integer(t('InvalidChaqracter')).transform((cv, ov) => {
      return isNaN(ov) ? Math.PI : cv;  //returning Math.PI(decimal value) to show the invalid charcter message.
    })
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
    setIsDirty(true);
  }

  const onDeleteTag = (tagName) => {
    setIsDirty(true);
    setListOfTags(listOfTags.filter((item) => {
      return item.name !== tagName;
    }));
  }

  /**
   * send Study data from to server.
   * @param {object} data <store the study form data>
   */

  const onSubmit = (data) => {
    let createUpdateComputingResponce;
    const isCreateResponce = true;
    if (isCreateResponce) {
      createUpdateComputingResponce = createComputingTask({
        variables: {
          object: {
            study_id: props.selectedStudy?.study_id,
            task_name: data.name,
            task_status: data.state,
            description: data.description ? data.description : "",
            study_resource_group_id: props.selectedStudyGroup?.study_resource_group_id,
            task_type: COMPUTING,
            tags: { data: listOfTags },
            computing_executable_filepath: "",
            computing_platform_type: data.operatingSystem,
            computing_app_type: data.applicationType,
            input_data_model_id: data.inputModel,
            is_multi_input: data.inputCheck ? data.inputCheck : false,
            output_data_model_id: data.outputModel,
            is_multi_output: data.outputCheck,
            computing_timeout: data.timeout,
            computing_timeout_unit: data.measure
          }
        }
      });
      createUpdateComputingResponce.then(res => {
        props.handleCloseComputingDialog(false, true);
      }, err => {
        setVariant(ERROR);
        setSnackMessage(t("ComputingFailedMessage"));
        setOpenSnack(true);
      });
    }
    else {
      createUpdateComputingResponce = updateComputingTask({
        variables: {
          "taskId": 85,
          "object":
          {
            "task_name": "task1",
            "task_status": "Draft",
            "description": "",
            "study_resource_group_id": 3,
            "task_type": "Computing",
            "computing_executable_filepath": "",
            "computing_platform_type": "Linux",
            "computing_app_type": "Matlab",
            "input_data_model_id": 1,
            "is_multi_input": true,
            "output_data_model_id": 2,
            "is_multi_output": true,
            "computing_timeout": 122,
            "computing_timeout_unit": ""

          },
          "taggedData": {
            "name": "tagb921",
            "value": "new1",
            "entity_type": "TASK",
            "entity_id": 85
          }
        }
      });
    }

  };

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  /**
   * Close Study dialog
   */
  const handleComputingDialog = () => {
    if (getValues(NAME_SCHEMA) || getValues(DESCRIPTION) || isDirty === true) {
      setConfirmationDialog(true);
    }
    else {
      props.setComputingTask(false);
      reset();
    }
  }

  return {
    onSubmit, listOfTags,
    parseStatus,
    parseStatusMessage, onAddTag,
    onDeleteTag, handleSubmit,
    control, setValue, handleSnackClose, openSnack, variant,
    snackMessage,
    handleComputingDialog,
    openConfirmationDialog,
    setConfirmationDialog,
    computingState,
    setComputingState,
    osListData,
    appTypeData,
    inputModel,
    outputModel,
    measureList,
    setIsDirty
  };
};

export default useComputingTask;