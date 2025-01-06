import { useState } from "react";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useSearchParams } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { ID } from "@core/constants";
import { getToken } from "@core/services/authService/authService";
import postUpdateMinMaxToleranceRequest from "@core/services/executionService/updateMinMaxToleranceRequest";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import useConfirmationService from "@core/utilities/useConfirmationService";
import useCanvasLocked from "@customHooks/useCanvasLocked";

const useMinMaxDialog = (props) => {
  const { t } = useTranslation();
  const { instance } = useMsal();
  const [searchParams] = useSearchParams();
  const { displayDefaultConfirmation } = useConfirmationService();

  const [selectedTaskType, setSelectedTaskType] = useState(null);
  const [selectedTaskInstances, setSelectedTaskInstances] = useState([]);

  const [isDirty, setIsDirty] = useState(false);

  const { isCanvasLocked } = useCanvasLocked();
  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);

  const selectedCanvasNodeTaskId = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails.data?.taskId);
  const selectedCanvasNodeInstanceId = searchParams?.get(ID);

  const additionalConfigurationDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration);
  const defaultParamsList = additionalConfigurationDetails?.default_params[selectedTaskType?.label] || [];
  const preventDefaultParameterDeselection = additionalConfigurationDetails?.preventDefaultParameterDeselection;


  /**
   * Form Validation schema
   */
  let schemaDetails = {
    taskField: yup.string().required(t("taskField")),
    taskInstances: yup
      .array()
      .min(1, t("SelectSubTask"))
      .required(t("SelectSubTask"))
      .test('sub-task-instance-version-different', t("taskInstanceVersionMismatchErrorMsg"), function (currentTaskInstances) {
        // return false if different versions task instances are selected
        return !currentTaskInstances.find((x) => x.mainTaskId !== currentTaskInstances[0].mainTaskId)
      }),
    parameter: yup
      .array()
      .min(1, t("ParameterWarningMsg"))
      .required(t("ParameterWarningMsg")),
  };

  const schema = yup.object().shape(schemaDetails);
  const {
    handleSubmit,
    formState: { errors },
    control,
    getValues,
    setValue,
    resetField,
  } = useForm({
    resolver: yupResolver(schema),
  });

  /**
   * To handle Task Type drop down change
   */
  const handleTaskTypeChange = (taskType, markDirty = true) => {
    if (taskType) {
      setSelectedTaskType(taskType);
      setSelectedTaskInstances([]);
    } else {
      // TO-DO: do we even need this else condition? When do we ever call this function with null / undefined argument?
      setSelectedTaskType(null);
      setSelectedTaskInstances([]);
    }

    // react hook form updates
    setValue('taskField', taskType?.label || '', { shouldValidate: true });
    // resetting error message for task instance dropdown
    resetField('taskInstances');

    // in the case of auto-selection of the task type without user intervention, form won't be marked dirty
    if (markDirty) {
      setIsDirty(true);
    }
  };

  /**
   * To handle Task instance drop down change
   * @selectedInstances - it is array of selected task instance nodes
   */
  const onTaskInstanceChange = (selectedInstances) => {
    setSelectedTaskInstances(selectedInstances);

    setIsDirty(true);
    setValue("taskInstances", selectedInstances, { shouldValidate: true });

    //resetting error message for parameter list
    resetField("parameter");
  };

  /**
   * To Submit form data
   */
  const onSubmit = (e) => {
    const error = Object.keys(errors).length;
    if (error) {
      return;
    } else if (selectedTaskType && selectedTaskInstances.length > 0 && getValues('parameter')?.length) {
      updateMMntParamterData();
      props.closeDialog();
      setIsDirty(false);
    }
  };

  /**
   * Function to close Dialog on Dirty check
   */
  const onMinMaxCloseClick = () => {
    if (isDirty && !isCanvasLocked) {
      displayDefaultConfirmation({ message: "OnCancelConfimationMessage", onSubmitCallBackFn:() => { onConfirmationClick();} })
    } else {
      props.closeDialog();
    }
  };

  /**
   * Function to close confirmation popup
   */
  const onConfirmationClick = () => {
    setIsDirty(true);
    props.closeDialog();
  };

  /* Call API and update the selected parameter data */
  const updateMMntParamterData = async () => {
    const payload = {
      taskId: selectedCanvasNodeTaskId,
      workspaceId: currentWorkSpaceId,
      taskInstanceId: selectedCanvasNodeInstanceId,
      taskInfo: {
        taskInstances: selectedTaskInstances.map((d) => ({ name: d.label, sourceNodeId: d.taskid })),
        parameters: getValues('parameter').map(param => ({
          name: param.key,
          displayName: param.displayName,
          bindingPath: param.finalPath,
          description: param.description
        })),
      },
    };
    getToken(instance, utilityServiceApiRequest).then((data) => {
      const token = data?.accessToken;
      props.setIsLoading(true);
      postUpdateMinMaxToleranceRequest(token, payload).then((response) => {
        props.setIsLoading(false);
        props.handleApiResponse(response);
        props.setIsLoading(false);
      });
    });
  };

  /* updated selected paramter data and run the validation*/
  const updateSelectedParameterData = (data, shouldValidate=true) => {
    setValue("parameter", data, { shouldValidate: shouldValidate });
    setIsDirty(true);
  }

  return {
    onMinMaxCloseClick,
    selectedTaskType,
    handleTaskTypeChange,
    onTaskInstanceChange,
    selectedTaskInstances,
    handleSubmit,
    onSubmit,
    control,
    errors,
    setIsDirty,
    preventDefaultParameterDeselection,
    updateSelectedParameterData,
    defaultParamsList
  };
};

export default useMinMaxDialog;