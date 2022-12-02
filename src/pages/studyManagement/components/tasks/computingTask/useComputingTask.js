import { useEffect, useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import {
  INVALID, VALID, NAME_SCHEMA, DESCRIPTION, CLICK_AWAY, STATE_SCHEMA, OS_SCHEMA, ERROR, MAX_TIMEOUT_LIMIT,
  TIMEOUT_SCHEMA, MEASURE_SCHEMA, APPLICATION_TYPE_SCHEMA, INPUT_CHECK_SCHEMA, OUTPUT_CHECK_SCHEMA, SUCCESS,
  MAX_DESCRIPTION_LIMIT, MAX_NAME_LIMIT, COMPUTING, MIN_TIMEOUT_LIMIT, DEFAULT_TIMEOUT_VALUE, INPUT_MODEL_SCHEMA,
  OUTPUT_MODEL_SCHEMA, TASK, AZURE_ACC_DETAIL, AUTHORIZATION, RESTYPE
} from "../../../../../core/constants";
import { GET_COMPUTING_STATE, GET_OPERATING_SYSTEM, GET_APPLICATION_TYPE, GET_DATA_MODEL } from "../../../../../core/services/dataService/studyManagement/tasks/queries";
import { CREATE_COMPUTING_TASK, UPDATE_COMPUTING_TASK, DELETE_COMPUTING_TASK } from "../../../../../core/services/dataService/studyManagement/tasks/mutations";
import { useMutation, useQuery } from "@apollo/client";
import { taskStatusEnum, computingOSEnum, computingApplicationEnum, computingMesureEnum } from "../../../../../core/enums";
// import axios from "axios";
import { v4 as uuidv4 } from 'uuid';
import { useMsal } from "@azure/msal-react";
import { getToken } from "../../../../../core/services/authService/authService";
import useFileService from "../../../../../core/services/fileService/useFileService";
import { sasApiRequest } from "../../../../../core/services/authService/authConfig";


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
  const [fileData, setFileData] = useState({});
  const { t } = useTranslation();
  const { data, loading, error } = useQuery(GET_COMPUTING_STATE);
  const osList = useQuery(GET_OPERATING_SYSTEM);
  const appType = useQuery(GET_APPLICATION_TYPE);
  const [isDirty, setIsDirty] = useState(false);
  const [isFileError, setIsFileError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { instance, accounts } = useMsal();
  const { createFolder, UploadToFileShare, getSasUrl } = useFileService();

  const initialState = {
    name: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.task_name : undefined,
    description: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.description : undefined,
    state: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.task_status : taskStatusEnum.Draft,
    os: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.computing_platform_type : computingOSEnum.Linux,
    appType: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.computing_app_type : computingApplicationEnum.Matlab,
    timeOut: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.computing_timeout : DEFAULT_TIMEOUT_VALUE,
    measure: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.computing_timeout_unit : computingMesureEnum.Hours,
    inputModelCheck: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.is_multi_input : false,
    outputModelCheck: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.is_multi_output : false,
    inputModelData: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.input_data_model?.data_model_id : undefined,
    outputModelData: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.output_data_model?.data_model_id : undefined,
    inputModelDataName: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.input_data_model?.data_model_name : undefined,
    outputModelDataName: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.output_data_model?.data_model_name : undefined,
    fileName: Object.keys(props.computingSelectedRowData).length !== 0 ? props?.computingSelectedRowData?.computing_executable_filepath : undefined
  };

  const [defaultValues, setDefaultValue] = useState(initialState);

  const dataModel = useQuery(GET_DATA_MODEL, {
    variables: {
      status: taskStatusEnum.Active,
      studyId: props.selectedStudy?.study_id
    }
  });
  const [createComputingTask] = useMutation(CREATE_COMPUTING_TASK);
  const [updateComputingTask] = useMutation(UPDATE_COMPUTING_TASK);
  const [deleteComputingTask] = useMutation(DELETE_COMPUTING_TASK);

  const state = [];
  const os = [];
  const app = [];
  const dataInModel = [];
  const dataOutModel = [];
  let measureValue;

  useEffect(() => {
    measureValue = [
      { label: computingMesureEnum.Milliseconds, selected: defaultValues.measure === computingMesureEnum.Milliseconds },
      { label: computingMesureEnum.Seconds, selected: defaultValues.measure === computingMesureEnum.Seconds },
      { label: computingMesureEnum.Minutes, selected: defaultValues.measure === computingMesureEnum.Minutes },
      { label: computingMesureEnum.Hours, selected: defaultValues.measure === computingMesureEnum.Hours },
    ]

    if (Object.keys(props.computingSelectedRowData).length !== 0) {
      data?.task_status.map((data) => {
        state.push({
          label: data.task_status,
          selected: data.task_status == defaultValues.state
        });
      });
    } else {
      data?.task_status.map((data) => {
        if (data.task_status !== taskStatusEnum.Disabled) {
          state.push({
            label: data.task_status,
            selected: data.task_status == defaultValues.state
          });
        }
      });
    }

    osList.data?.platform_type.map((data) => {
      os.push({
        label: data.platform_type,
        selected: (data.platform_type == defaultValues.os)
      });
    });

    appType.data?.computing_app_type.map((data) => {
      app.push({
        label: data.computing_app_type,
        selected: (data.computing_app_type == defaultValues.appType)
      })
    });

    dataModel.data?.data_model.map((data) => {
      dataInModel.push({
        label: data.data_model_name,
        id: data.data_model_id,
        selected: (data.data_model_name == defaultValues.inputModelDataName)
      })
    });

    dataModel.data?.data_model.map((data) => {
      dataOutModel.push({
        label: data.data_model_name,
        id: data.data_model_id,
        selected: (data.data_model_name == defaultValues.outputModelDataName)
      })
    });

    setValue(NAME_SCHEMA, defaultValues.name);
    setValue(STATE_SCHEMA, defaultValues.state);
    setValue(DESCRIPTION, defaultValues.description);
    setValue(OS_SCHEMA, defaultValues.os);
    setValue(APPLICATION_TYPE_SCHEMA, defaultValues.appType);
    setValue(TIMEOUT_SCHEMA, defaultValues.timeOut);
    setValue(MEASURE_SCHEMA, defaultValues.measure);
    setValue(INPUT_MODEL_SCHEMA, defaultValues.inputModelData)
    setValue(OUTPUT_MODEL_SCHEMA, defaultValues.outputModelData)
    setValue(INPUT_CHECK_SCHEMA, defaultValues.inputModelCheck);
    setValue(OUTPUT_CHECK_SCHEMA, defaultValues.outputModelCheck);
    setListOfTags([]);
    props.computingSelectedRowData?.tags?.map((tag) => {
      setListOfTags(prevValue => [...prevValue, { name: tag.name.trim(), value: tag.value.trim() }]);
    });

    setComputingState(state);
    setOsListData(os);
    setAppTypeData(app);
    setInputModel(dataInModel);
    setOutputModel(dataOutModel);
    setMeasureList(measureValue);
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
      }),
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

  const onSubmit = async (data) => {
    let createUpdateComputingResponce;
    let token, folderUrl, fileUrl;
    const uid = uuidv4();
    setIsLoading(false);
    if (Object.keys(props.computingSelectedRowData).length === 0 && props.computingSelectedRowData.constructor === Object) {
      if (fileData.name === undefined || fileData.status !== "success") {
        return;
      }
      await getToken(instance, sasApiRequest).then((data) => {
        token = data?.accessToken;
      }).catch(err => {
        setVariant(ERROR);
        setSnackMessage(t("ComputingFailedMessage"));
        setOpenSnack(true);
        setIsLoading(true);
      });
      await getSasUrl(token).then((data) => {
        folderUrl = `${data?.data?.fileShareUri}/${uid}${data?.data?.sasToken}&${RESTYPE}`;
        fileUrl = `${data?.data?.fileShareUri}/${uid}/${fileData.name}${data?.data?.sasToken}`;
        console.log(folderUrl, "=====", fileUrl)
      }).catch(err => {
        setVariant(ERROR);
        setSnackMessage(t("ComputingFailedMessage"));
        setOpenSnack(true);
        setIsLoading(true);
      });
      // fileShareUri
      // :
      // "https://gridsta.file.core.windows.net:443/share1"
      // sasToken
      // :
      // "?sv=2018-03-28&sr=s&sig=KrVIel%2BV20wQWbC0ILqd8FpGZWlsWrzUr7oGliFtqWc%3D&st=2022-12-01T11%3A27%3A48Z&se=2022-12-01T11%3A37%3A48Z&sp=w"
      //const urlFo = `${AZURE_ACC_DETAIL}${uid}?${RESTYPE}&${AUTHORIZATION}`;
      //const urlFi = `${AZURE_ACC_DETAIL}${uid}/${fileData.name}?${AUTHORIZATION}`;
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
            computing_executable_filepath: fileData.name,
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
      createUpdateComputingResponce.then(async res => {
        const taskId = res.data.insert_task_one.task_id;
        await createFolder(folderUrl).then(async response => {
          if (response.status === 201) {
            await UploadToFileShare(fileData, fileUrl).then(res => {
              if (res.status === 201) {
                props.handleCloseComputingDialog(false, true);
              }
            }).catch(err => {
              const deleteTask = deleteComputingTask({
                variables: {
                  taskId: taskId
                }
              });
              setVariant(ERROR);
              setSnackMessage(t("ComputingFailedMessage"));
              setOpenSnack(true);
              setIsLoading(true);
            });
          }
        }).catch(err => {
          const deleteTask = deleteComputingTask({
            variables: {
              taskId: taskId
            }
          });
          setVariant(ERROR);
          setSnackMessage(t("ComputingFailedMessage"));
          setOpenSnack(true);
          setIsLoading(true);
        });
        //props.handleCloseComputingDialog(false, true);
      }, err => {
        setVariant(ERROR);
        setSnackMessage(t("ComputingFailedMessage"));
        setOpenSnack(true);
        setIsLoading(true);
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
                entity_type: TASK,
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
    measureList,
    setFileData,
    fileData,
    setIsFileError,
    isFileError,
    defaultValues,
    setIsDirty,
    isLoading,
    setIsLoading
  };
};

export default useComputingTask;