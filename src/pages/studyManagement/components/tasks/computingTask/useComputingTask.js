import { useEffect, useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import {
  INVALID, VALID, NAME_SCHEMA, DESCRIPTION, CLICK_AWAY, STATE_SCHEMA, OS_SCHEMA, ERROR, MAX_TIMEOUT_LIMIT,
  TIMEOUT_SCHEMA, MEASURE_SCHEMA, APPLICATION_TYPE_SCHEMA, INPUT_CHECK_SCHEMA, OUTPUT_CHECK_SCHEMA, SUCCESS,
  MAX_DESCRIPTION_LIMIT, MAX_NAME_LIMIT, COMPUTING, MIN_TIMEOUT_LIMIT, DEFAULT_TIMEOUT_VALUE, INPUT_MODEL_SCHEMA,
  OUTPUT_MODEL_SCHEMA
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
  const [defaultValues, setDefaultValue] = useState({});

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
    const dataInModel = [];
    const dataOutModel = [];
    let measureValue;
    if (Object.keys(props.computingSelectedRowData).length === 0) {
      measureValue = [
        { label: computingMesureEnum.Milliseconds },
        { label: computingMesureEnum.Seconds },
        { label: computingMesureEnum.Minutes },
        { label: computingMesureEnum.Hours, selected: true },
      ]
    } else {
      measureValue = [
        { label: computingMesureEnum.Milliseconds, selected: props.computingSelectedRowData.computing_timeout_unit === computingMesureEnum.Milliseconds },
        { label: computingMesureEnum.Seconds, selected: props.computingSelectedRowData.computing_timeout_unit === computingMesureEnum.Seconds },
        { label: computingMesureEnum.Minutes, selected: props.computingSelectedRowData.computing_timeout_unit === computingMesureEnum.Minutes },
        { label: computingMesureEnum.Hours, selected: props.computingSelectedRowData.computing_timeout_unit === computingMesureEnum.Hours },
      ]
    }
    data?.task_status.map((data) => {
      if (Object.keys(props.computingSelectedRowData).length === 0 && props.computingSelectedRowData.constructor === Object) {
        if (data.task_status !== taskStatusEnum.Disabled) {
          state.push({
            label: data.task_status,
            selected: data.task_status == taskStatusEnum.Draft
          });
        }
      } else {
        if (props.computingSelectedRowData.task_status === taskStatusEnum.Draft) {
          state.push({
            label: data.task_status,
            selected: data.task_status == props.computingSelectedRowData.task_status
          });
        } else {
          if (data.task_status !== taskStatusEnum.Draft) {
            state.push({
              label: data.task_status,
              selected: data.task_status == props.computingSelectedRowData.task_status
            });
          }
        }
      }
    });
    osList.data?.platform_type.map((data) => {
      if (Object.keys(props.computingSelectedRowData).length === 0) {
        os.push({
          label: data.platform_type,
          selected: (data.platform_type == computingOSEnum.Linux)
        });
      } else {
        os.push({
          label: data.platform_type,
          selected: (data.platform_type == props.computingSelectedRowData.computing_platform_type)
        });
      }
    });
    appType.data?.computing_app_type.map((data) => {
      if (Object.keys(props.computingSelectedRowData).length === 0) {
        app.push({
          label: data.computing_app_type,
          selected: (data.computing_app_type == computingApplicationEnum.Matlab)
        })
      } else {
        app.push({
          label: data.computing_app_type,
          selected: (data.computing_app_type == props.computingSelectedRowData.computing_app_type)
        })
      }
    });
    dataModel.data?.data_model.map((data) => {
      if (Object.keys(props.computingSelectedRowData).length === 0) {
        dataInModel.push({
          label: data.data_model_name,
          id: data.data_model_id,
        })
      } else {
        dataInModel.push({
          label: data.data_model_name,
          id: data.data_model_id,
          selected: (data.data_model_name == props.computingSelectedRowData.input_data_model.data_model_name)
        })
      }
    });
    dataModel.data?.data_model.map((data) => {
      if (Object.keys(props.computingSelectedRowData).length === 0) {
        dataOutModel.push({
          label: data.data_model_name,
          id: data.data_model_id,
        })
      } else {
        dataOutModel.push({
          label: data.data_model_name,
          id: data.data_model_id,
          selected: (data.data_model_name == props.computingSelectedRowData.output_data_model.data_model_name)
        })
      }
    })

    setComputingState(state);
    setOsListData(os);
    setAppTypeData(app);
    setInputModel(dataInModel);
    setOutputModel(dataOutModel);
    setMeasureList(measureValue);

    if (Object.keys(props.computingSelectedRowData).length === 0 && props.computingSelectedRowData.constructor === Object) {
      setValue(STATE_SCHEMA, taskStatusEnum.Draft);
      setValue(OS_SCHEMA, computingOSEnum.Linux);
      setValue(APPLICATION_TYPE_SCHEMA, computingApplicationEnum.Matlab);
      setValue(TIMEOUT_SCHEMA, DEFAULT_TIMEOUT_VALUE);
      setValue(MEASURE_SCHEMA, computingMesureEnum.Hours);
      setValue(INPUT_CHECK_SCHEMA, false);
      setValue(OUTPUT_CHECK_SCHEMA, false);
      setDefaultValue({
        name: undefined,
        description: undefined,
        state: taskStatusEnum.Draft,
        os: computingOSEnum.Linux,
        appType: computingApplicationEnum.Matlab,
        timeOut: DEFAULT_TIMEOUT_VALUE,
        measure: computingMesureEnum.Hours,
        inputModelCheck: false,
        outputModelCheck: false,
        inputModelData: undefined,
        outputModelData: undefined
      });
    }
    else {
      setValue(NAME_SCHEMA, props.computingSelectedRowData.task_name);
      setValue(STATE_SCHEMA, props.computingSelectedRowData.task_status);
      setValue(DESCRIPTION, props.computingSelectedRowData.description);
      setValue(OS_SCHEMA, props.computingSelectedRowData.computing_platform_type);
      setValue(APPLICATION_TYPE_SCHEMA, props.computingSelectedRowData.computing_app_type);
      setValue(TIMEOUT_SCHEMA, props.computingSelectedRowData.computing_timeout);
      setValue(MEASURE_SCHEMA, props.computingSelectedRowData.computing_timeout_unit);
      setValue(INPUT_MODEL_SCHEMA, props.computingSelectedRowData.input_data_model.data_model_id)
      setValue(OUTPUT_MODEL_SCHEMA, props.computingSelectedRowData.output_data_model.data_model_id)
      setValue(INPUT_CHECK_SCHEMA, props.computingSelectedRowData.is_multi_input);
      setValue(OUTPUT_CHECK_SCHEMA, props.computingSelectedRowData.is_multi_output);
      setListOfTags([]);
      props.computingSelectedRowData.tags.map((tag) => {
        setListOfTags(prevValue => [...prevValue, { name: tag.name.trim(), value: tag.value.trim() }]);
      });
      setDefaultValue({
        name: props.computingSelectedRowData.task_name,
        description: props.computingSelectedRowData.description,
        state: props.computingSelectedRowData.task_status,
        os: props.computingSelectedRowData.computing_platform_type,
        appType: props.computingSelectedRowData.computing_app_type,
        timeOut: props.computingSelectedRowData.computing_timeout,
        measure: props.computingSelectedRowData.computing_timeout_unit,
        inputModelCheck: props.computingSelectedRowData.is_multi_input,
        outputModelCheck: props.computingSelectedRowData.is_multi_output,
        inputModelData: props.computingSelectedRowData.input_data_model.data_model_id,
        outputModelData: props.computingSelectedRowData.output_data_model.data_model_id
      });
    }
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
    timeout: yup.number().required(t('ComputingTimeoutMessage')).min(MIN_TIMEOUT_LIMIT, t('ComputingTimeoutLimitMessage')).max(MAX_TIMEOUT_LIMIT, t('ComputingTimeoutLimitMessage'))
      .transform((cv, ov) => {
        return ov.toString().trim() === '' ? undefined : cv;
      }).integer(t('InvalidChaqracter')).transform((cv, ov) => {
        return isNaN(ov) ? Math.PI : cv;  //returning Math.PI(decimal value) to show the invalid charcter message.
      }).transform((cv, ov) => {
        return ov.toString().includes('.') ? Math.PI : cv;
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
    if (Object.keys(props.computingSelectedRowData).length === 0 && props.computingSelectedRowData.constructor === Object) {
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
          taskId: props.computingSelectedRowData?.task_id,
          object:
          {
            task_name: data.name,
            task_status: data.state,
            description: data.description ? data.description : "",
            study_resource_group_id: props.selectedStudyGroup?.study_resource_group_id,
            task_type: COMPUTING,
            computing_executable_filepath: "",
            computing_platform_type: data.operatingSystem,
            computing_app_type: data.applicationType,
            input_data_model_id: data.inputModel,
            is_multi_input: data.inputCheck,
            output_data_model_id: data.outputModel,
            is_multi_output: data.outputCheck,
            computing_timeout: data.timeout,
            computing_timeout_unit: data.measure
          },
          taggedData:
            listOfTags.map((item) => {
              return {
                name: item.name,
                value: item.value,
                entity_type: "TASK",
                //entity_type: props.computingSelectedRowData?.__typename,
                entity_id: props.computingSelectedRowData?.task_id
              }
            })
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

  };

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  /**
   * Close Study dialog
   */
  const handleComputingDialog = () => {
    if ((defaultValues.name != getValues(NAME_SCHEMA)) || (defaultValues.description != getValues(DESCRIPTION))
      || (defaultValues.state != getValues(STATE_SCHEMA)) || (defaultValues.os != getValues(OS_SCHEMA))
      || (defaultValues.appType != getValues(APPLICATION_TYPE_SCHEMA)) || (defaultValues.inputModelData != getValues(INPUT_MODEL_SCHEMA))
      || (defaultValues.outputModelData != getValues(OUTPUT_MODEL_SCHEMA)) || (defaultValues.inputModelCheck != getValues(INPUT_CHECK_SCHEMA))
      || (defaultValues.outputModelCheck != getValues(OUTPUT_CHECK_SCHEMA)) || (defaultValues.timeOut != getValues(TIMEOUT_SCHEMA))
      || (defaultValues.measure != getValues(MEASURE_SCHEMA)) || isDirty) {
      setConfirmationDialog(true);
      props.setComputingSelectedRowData({});
    }
    else {
      props.setComputingTask(false);
      props.setComputingSelectedRowData({});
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
    measureList
  };
};

export default useComputingTask;