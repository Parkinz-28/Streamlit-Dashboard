import { useEffect, useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import {
  INVALID, VALID, NAME_SCHEMA, DESCRIPTION, CLICK_AWAY, STATE_SCHEMA, OS_SCHEMA, ERROR,
  TIMEOUT_SCHEMA, MEASURE_SCHEMA, APPLICATION_TYPE_SCHEMA, INPUT_CHECK_SCHEMA, OUTPUT_CHECK_SCHEMA, SUCCESS
} from "../../../../../core/constants";
import { GET_COMPUTING_STATE, GET_OPERATING_SYSTEM, GET_APPLICATION_TYPE, GET_DATA_MODEL } from "../../../../../core/services/dataService/studyManagement/tasks/queries";
import { CREATE_COMPUTING_TASK } from "../../../../../core/services/dataService/studyManagement/tasks/mutations";
import { useMutation, useQuery } from "@apollo/client";
import { computingStatusEnum, computingOSEnum, computingApplicationEnum } from "../../../../../core/enums";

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
  const { t } = useTranslation();
  const { data, loading, error } = useQuery(GET_COMPUTING_STATE);
  const osList = useQuery(GET_OPERATING_SYSTEM);
  const appType = useQuery(GET_APPLICATION_TYPE);
  const dataModel = useQuery(GET_DATA_MODEL, {
    variables: {
      status: computingStatusEnum.Active,
      studyId: props.selectedStudy?.study_id
    }
  });
  const [createComputingTask, { createComputing, createComputingLoading, createComputingError }] = useMutation(CREATE_COMPUTING_TASK);


  useEffect(() => {
    const state = [];
    const os = [];
    const app = [];
    const dataInOutModel = [];
    data?.task_status.map((data) => {
      if (data.task_status !== "Disabled") {
        state.push({
          label: data.task_status,
          selected: data.task_status == computingStatusEnum.Draft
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
    setValue(STATE_SCHEMA, "Draft");
    setValue(OS_SCHEMA, "Linux");
    setValue(APPLICATION_TYPE_SCHEMA, "Matlab");
    setValue(TIMEOUT_SCHEMA, 100);
    setValue(MEASURE_SCHEMA, "Hours");
    setValue(INPUT_CHECK_SCHEMA, false);
    setValue(OUTPUT_CHECK_SCHEMA, false);
  }, [data, osList.data, appType.data]);

  /**
   *  Schema for validating the form fields
   */
  const schema = yup.object().shape({
    name: yup.string().required(t('StudyNameReqMessage')).max(60, t('NameLimitErrMessage')).trim(),
    description: yup.string().max(500, t('DescriptionLimitErrMessage')).nullable(),
    state: yup.string().required(t('ComputingStateReqMessage')),
    operatingSystem: yup.string().required(t('ComputingOSReqMessage')),
    applicationType: yup.string().required(t('ComputingAppReqMessage')),
    inputModel: yup.string().required(t('ComputingInputReqMessage')),
    outputModel: yup.string().required(t('ComputingOutputReqMessage')),
    measure: yup.string().required(t('ComputingMeasureReqMessage')),
    timeout: yup.number().required(t('ComputingTimeoutMessage')).min(1, t('ComputingTimeoutMessage')).max(2147483647, t('ComputingTimeoutMessage'))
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
    setListOfTags(prevValue => [...prevValue, tag]);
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
    console.log("data", data);
    const createComputingResponce = createComputingTask({
      variables: {
        object: {
          task_name: data.name,
          task_status: data.state,
          description: data.description ? data.description : "",
          study_resource_group_id: props.selectedStudyGroup?.study_resource_group_id,
          task_type: "Computing",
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
    createComputingResponce.then(res => {
      setVariant(SUCCESS);
      setSnackMessage(t("ComputingSuccesMessage"));
      setOpenSnack(true);
    }, err => {
      setVariant(ERROR);
      setSnackMessage(t("ComputingFailedMessage"));
      setOpenSnack(true);
    });
  };

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
    props.setComputingTask(false);
    reset();
  };

  /**
   * Close Study dialog
   */
  const handleCloseComputingDialog = () => {
    if (getValues(NAME_SCHEMA) || getValues(DESCRIPTION) || listOfTags.length !== 0) {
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
    handleCloseComputingDialog,
    openConfirmationDialog,
    setConfirmationDialog,
    computingState,
    setComputingState,
    osListData,
    appTypeData,
    inputModel,
    outputModel
  };
};

export default useComputingTask;